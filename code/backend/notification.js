const mongoose = require('mongoose');

const notificationSchema =
  new mongoose.Schema(
    {
      recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },

      actor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },

      message: {
        type: String,
        required: true
      },

      type: {
        type: String,
        enum: [
          'new_post',
          'team_created',
          'join_request',
          'join_accepted',
          'join_rejected',
          'team_invite',
          'invite_accepted',
          'invite_rejected'
        ],
        required: true
      },

      relatedTeam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team'
      },

      relatedPost: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post'
      },

      read: {
        type: Boolean,
        default: false
      }
    },
    {
      timestamps: true
    }
  );

module.exports =
  mongoose.model(
    'Notification',
    notificationSchema
  );