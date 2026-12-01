const express = require('express');

const router =
  express.Router();

const Post = require('./post');
const User = require('./user');
const Notification =
  require('./notification');

const {
  protect,
  authorize
} = require('./auth');


// GET ALL POSTS

router.get(
  '/',
  protect,
  async (req, res) => {

    try {

      const posts =
        await Post.find()
          .populate(
            'teacher',
            'name department designation'
          )
          .sort({
            createdAt: -1
          });

      res.json(posts);

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// CREATE POST - TEACHER ONLY

router.post(
  '/',
  protect,
  authorize('teacher'),
  async (req, res) => {

    try {

      const {
        title,
        type,
        description,
        requiredSkills
      } = req.body;

      if (
        !title ||
        !type ||
        !description
      ) {
        return res.status(400).json({
          message:
            'Title, type and description are required.'
        });
      }

      const post =
        await Post.create({

          teacher:
            req.user.id,

          title,

          type,

          description,

          requiredSkills:
            requiredSkills || []

        });


      const students =
        await User.find({
          role: 'student'
        }).select('_id');


      if (students.length > 0) {

        const notifications =
          students.map(student => ({

            recipient:
              student._id,

            actor:
              req.user.id,

            message:
              `${title} has been posted by a teacher.`,

            type:
              'new_post',

            relatedPost:
              post._id

          }));

        await Notification.insertMany(
          notifications
        );
      }


      const populatedPost =
        await Post.findById(
          post._id
        ).populate(
          'teacher',
          'name department designation'
        );


      res.status(201).json({
        message:
          'Post published successfully',

        post:
          populatedPost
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