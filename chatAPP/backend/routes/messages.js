const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Get messages for a chat room (protected)
router.get('/room/:roomId', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user.id;

    // Verify user has access to this room
    // For simplicity, we'll assume roomId is either:
    // 1. A direct message room between two users (format: "user1-user2" sorted)
    // 2. A group chat room that the user is a member of
    
    // For now, we'll just fetch messages for the room
    const result = await pool.query(
      `SELECT m.*, 
              u.id as sender_id, 
              u.first_name as sender_first_name, 
              u.last_name as sender_last_name,
              u.username as sender_username
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.room_id = $1
       ORDER BY m.created_at ASC`,
      [roomId]
    );

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get chat rooms for current user (protected)
router.get('/rooms', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all direct message rooms where user is involved
    const result = await pool.query(
      `SELECT DISTINCT room_id,
              MAX(created_at) as last_message_time
       FROM messages
       WHERE room_id LIKE $1 OR room_id LIKE $2
       GROUP BY room_id
       ORDER BY last_message_time DESC`,
      [`%${userId}%`, `%-${userId}-%`]
    );

    // For each room, get the other user's info (for direct messages)
    const roomsWithDetails = await Promise.all(
      result.rows.map(async (room) => {
        // Extract user IDs from room ID (format: "user1-user2")
        const userIds = room.room_id.split('-').filter(id => id !== userId);
        
        if (userIds.length === 1) {
          // Direct message
          const otherUserId = userIds[0];
          const userResult = await pool.query(
            `SELECT id, first_name, last_name, username, bio 
             FROM users 
             WHERE id = $1`,
            [otherUserId]
          );

          return {
            roomId: room.room_id,
            type: 'direct',
            lastMessageTime: room.last_message_time,
            otherUser: userResult.rows[0] || null
          };
        } else {
          // Group chat (simplified - just return basic info)
          return {
            roomId: room.room_id,
            type: 'group',
            lastMessageTime: room.last_message_time,
            name: `Group: ${room.room_id}`
          };
        }
      })
    );

    res.json({ rooms: roomsWithDetails });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new direct message room (protected)
router.post('/room/direct/:otherUserId', authMiddleware, async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user.id;

    // Check if other user exists
    const userCheck = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [otherUserId]
    );

    if (userCheck.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create room ID (sorted to ensure uniqueness)
    const roomId = [userId, otherUserId].sort().join('-');

    // Check if room already exists
    const roomCheck = await pool.query(
      'SELECT room_id FROM messages WHERE room_id = $1 LIMIT 1',
      [roomId]
    );

    if (roomCheck.rows.length > 0) {
      return res.json({ 
        message: 'Room already exists',
        roomId 
      });
    }

    res.status(201).json({
      message: 'Direct message room created',
      roomId,
      otherUserId
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Send a message (protected - though real-time messages go through socket.io)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { roomId, content } = req.body;
    const senderId = req.user.id;

    if (!roomId || !content || content.trim() === '') {
      return res.status(400).json({ error: 'Room ID and content are required' });
    }

    const result = await pool.query(
      `INSERT INTO messages (room_id, sender_id, content) 
       VALUES ($1, $2, $3) 
       RETURNING *,
       (SELECT first_name FROM users WHERE id = $2) as sender_first_name,
       (SELECT last_name FROM users WHERE id = $2) as sender_last_name,
       (SELECT username FROM users WHERE id = $2) as sender_username`,
      [roomId, senderId, content.trim()]
    );

    res.status(201).json({
      message: 'Message sent successfully',
      message: result.rows[0]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;