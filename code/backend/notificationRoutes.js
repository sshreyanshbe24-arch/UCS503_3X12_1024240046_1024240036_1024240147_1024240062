const express = require('express');

const router =
  express.Router();

const Notification =
  require('./notification');

const {
  protect
} = require('./auth');


// GET NOTIFICATIONS

router.get(
  '/',
  protect,
  async (req, res) => {

    try {

      const notifications =
        await Notification.find({
          recipient:
            req.user.id
        })
          .populate(
            'actor',
            'name'
          )
          .populate(
            'relatedTeam',
            'name'
          )
          .populate(
            'relatedPost',
            'title type'
          )
          .sort({
            createdAt: -1
          });

      res.json(notifications);

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// MARK ONE AS READ

router.put(
  '/:id/read',
  protect,
  async (req, res) => {

    try {

      const notification =
        await Notification.findOne({
          _id:
            req.params.id,

          recipient:
            req.user.id
        });

      if (!notification) {
        return res.status(404).json({
          message:
            'Notification not found.'
        });
      }

      notification.read =
        true;

      await notification.save();

      res.json({
        message:
          'Notification marked as read.'
      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// MARK ALL AS READ

router.put(
  '/read-all',
  protect,
  async (req, res) => {

    try {

      await Notification.updateMany(
        {
          recipient:
            req.user.id
        },
        {
          read: true
        }
      );

      res.json({
        message:
          'All notifications marked as read.'
      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


module.exports = router;