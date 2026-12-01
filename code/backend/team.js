const mongoose = require('mongoose');

const messageSchema =
  new mongoose.Schema(
    {
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },

      message: {
        type: String,
        required: true,
        trim: true
      },

      createdAt: {
        type: Date,
        default: Date.now
      }
    },
    {
      _id: true
    }
  );


const teamSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true
      },

      description: {
        type: String,
        required: true,
        trim: true
      },

      requiredSkills: {
        type: [String],
        default: []
      },

      post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true
      },

      leader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },

      members: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
          },

          joinedAt: {
            type: Date,
            default: Date.now
          }
        }
      ],

      joinRequests: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
          },

          createdAt: {
            type: Date,
            default: Date.now
          }
        }
      ],

      invites: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
          },

          createdAt: {
            type: Date,
            default: Date.now
          }
        }
      ],

      messages: [
        messageSchema
      ]
    },
    {
      timestamps: true
    }
  );


module.exports =
  mongoose.model(
    'Team',
    teamSchema
  );