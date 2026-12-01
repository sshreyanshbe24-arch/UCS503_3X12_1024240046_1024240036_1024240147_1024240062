const express = require('express');

const router =
  express.Router();

const Team = require('./team');
const Post = require('./post');
const User = require('./user');
const Notification =
  require('./notification');

const {
  protect,
  authorize
} = require('./auth');


// ==========================================
// AVAILABLE TEAMS
// ==========================================

router.get(
  '/available',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const teams =
        await Team.find({
          'members.user': {
            $ne: req.user.id
          }
        })
          .populate(
            'leader',
            'name department skills'
          )
          .populate(
            'post',
            'title type'
          )
          .populate(
            'members.user',
            'name skills'
          )
          .sort({
            createdAt: -1
          });

      res.json(teams);

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// MY TEAMS
// ==========================================

router.get(
  '/mine',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const teams =
        await Team.find({
          'members.user':
            req.user.id
        })
          .populate(
            'leader',
            'name department'
          )
          .populate(
            'post',
            'title type'
          )
          .populate(
            'members.user',
            'name email skills department profilePicture'
          )
          .sort({
            createdAt: -1
          });

      res.json(teams);

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// ALL STUDENT MEMBERS
// ==========================================

router.get(
  '/members',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const members =
        await User.find({

          role: 'student',

          _id: {
            $ne: req.user.id
          }

        }).select(
          'name email department cgpa skills profilePicture'
        );

      res.json(members);

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// CREATE TEAM FROM TEACHER POST
// ==========================================

router.post(
  '/from-post/:postId',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const {
        name,
        description,
        requiredSkills
      } = req.body;

      if (
        !name ||
        !description
      ) {
        return res.status(400).json({
          message:
            'Team name and description are required.'
        });
      }

      const post =
        await Post.findById(
          req.params.postId
        );

      if (!post) {
        return res.status(404).json({
          message: 'Post not found'
        });
      }


      const team =
        await Team.create({

          name,

          description,

          requiredSkills:
            requiredSkills || [],

          post:
            post._id,

          leader:
            req.user.id,

          members: [
            {
              user:
                req.user.id
            }
          ]

        });


      await Notification.create({

        recipient:
          post.teacher,

        actor:
          req.user.id,

        message:
          `A student created the team "${name}" under your post "${post.title}".`,

        type:
          'team_created',

        relatedTeam:
          team._id,

        relatedPost:
          post._id

      });


      const populatedTeam =
        await Team.findById(
          team._id
        )
          .populate(
            'leader',
            'name department'
          )
          .populate(
            'post',
            'title type'
          )
          .populate(
            'members.user',
            'name skills department'
          );


      res.status(201).json({

        message:
          'Team created successfully',

        team:
          populatedTeam

      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// SEND JOIN REQUEST
// ==========================================

router.post(
  '/:teamId/join',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(404).json({
          message: 'Team not found'
        });
      }


      const alreadyMember =
        team.members.some(
          member =>
            String(member.user) ===
            String(req.user.id)
        );

      if (alreadyMember) {
        return res.status(400).json({
          message:
            'You are already a member of this team.'
        });
      }


      const alreadyRequested =
        team.joinRequests.some(
          request =>
            String(request.user) ===
            String(req.user.id)
        );

      if (alreadyRequested) {
        return res.status(400).json({
          message:
            'Join request already sent.'
        });
      }


      team.joinRequests.push({
        user:
          req.user.id
      });

      await team.save();


      await Notification.create({

        recipient:
          team.leader,

        actor:
          req.user.id,

        message:
          'A student has requested to join your team.',

        type:
          'join_request',

        relatedTeam:
          team._id

      });


      res.json({
        message:
          'Join request sent successfully'
      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// ACCEPT / REJECT JOIN REQUEST
// TEAM LEADER ONLY
// ==========================================

router.put(
  '/:teamId/requests/:requestUserId',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const {
        action
      } = req.body;

      if (
        !['accept', 'reject']
          .includes(action)
      ) {
        return res.status(400).json({
          message:
            'Invalid action'
        });
      }


      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(404).json({
          message: 'Team not found'
        });
      }


      if (
        String(team.leader) !==
        String(req.user.id)
      ) {
        return res.status(403).json({
          message:
            'Only the team leader can manage requests.'
        });
      }


      const requestIndex =
        team.joinRequests.findIndex(
          request =>
            String(request.user) ===
            String(
              req.params.requestUserId
            )
        );

      if (requestIndex === -1) {
        return res.status(404).json({
          message:
            'Join request not found.'
        });
      }


      const requestedUser =
        team.joinRequests[
          requestIndex
        ].user;


      team.joinRequests.splice(
        requestIndex,
        1
      );


      if (action === 'accept') {

        const alreadyMember =
          team.members.some(
            member =>
              String(member.user) ===
              String(requestedUser)
          );

        if (!alreadyMember) {

          team.members.push({
            user:
              requestedUser
          });
        }
      }


      await team.save();


      await Notification.create({

        recipient:
          requestedUser,

        actor:
          req.user.id,

        message:
          action === 'accept'
            ? `Your request to join "${team.name}" was accepted.`
            : `Your request to join "${team.name}" was rejected.`,

        type:
          action === 'accept'
            ? 'join_accepted'
            : 'join_rejected',

        relatedTeam:
          team._id

      });


      res.json({
        message:
          action === 'accept'
            ? 'Join request accepted.'
            : 'Join request rejected.'
      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// INVITE MEMBER
// TEAM LEADER ONLY
// ==========================================

router.post(
  '/:teamId/invite/:userId',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(404).json({
          message: 'Team not found'
        });
      }


      if (
        String(team.leader) !==
        String(req.user.id)
      ) {
        return res.status(403).json({
          message:
            'Only the team leader can invite members.'
        });
      }


      const invitedUser =
        await User.findById(
          req.params.userId
        );

      if (
        !invitedUser ||
        invitedUser.role !== 'student'
      ) {
        return res.status(404).json({
          message:
            'Student not found.'
        });
      }


      if (
        String(invitedUser._id) ===
        String(req.user.id)
      ) {
        return res.status(400).json({
          message:
            'You cannot invite yourself.'
        });
      }


      const alreadyMember =
        team.members.some(
          member =>
            String(member.user) ===
            String(invitedUser._id)
        );

      if (alreadyMember) {
        return res.status(400).json({
          message:
            'This student is already a team member.'
        });
      }


      const alreadyInvited =
        team.invites.some(
          invite =>
            String(invite.user) ===
            String(invitedUser._id)
        );

      if (alreadyInvited) {
        return res.status(400).json({
          message:
            'Invitation already sent.'
        });
      }


      team.invites.push({
        user:
          invitedUser._id
      });

      await team.save();


      await Notification.create({

        recipient:
          invitedUser._id,

        actor:
          req.user.id,

        message:
          `You have been invited to join "${team.name}".`,

        type:
          'team_invite',

        relatedTeam:
          team._id

      });


      res.json({
        message:
          'Invitation sent successfully.'
      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// ACCEPT / REJECT INVITATION
// ==========================================

router.put(
  '/:teamId/invites/:inviteUserId',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const {
        action
      } = req.body;

      if (
        !['accept', 'reject']
          .includes(action)
      ) {
        return res.status(400).json({
          message:
            'Invalid action'
        });
      }


      if (
        String(req.user.id) !==
        String(req.params.inviteUserId)
      ) {
        return res.status(403).json({
          message:
            'You can only manage your own invitation.'
        });
      }


      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(404).json({
          message: 'Team not found'
        });
      }


      const inviteIndex =
        team.invites.findIndex(
          invite =>
            String(invite.user) ===
            String(req.user.id)
        );

      if (inviteIndex === -1) {
        return res.status(404).json({
          message:
            'Invitation not found.'
        });
      }


      team.invites.splice(
        inviteIndex,
        1
      );


      if (action === 'accept') {

        const alreadyMember =
          team.members.some(
            member =>
              String(member.user) ===
              String(req.user.id)
          );

        if (!alreadyMember) {

          team.members.push({
            user:
              req.user.id
          });
        }
      }


      await team.save();


      await Notification.create({

        recipient:
          team.leader,

        actor:
          req.user.id,

        message:
          action === 'accept'
            ? `Your invitation to "${team.name}" was accepted.`
            : `Your invitation to "${team.name}" was rejected.`,

        type:
          action === 'accept'
            ? 'invite_accepted'
            : 'invite_rejected',

        relatedTeam:
          team._id

      });


      res.json({
        message:
          action === 'accept'
            ? 'Invitation accepted.'
            : 'Invitation rejected.'
      });

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// GET TEAM CHAT
// ==========================================

router.get(
  '/:teamId/messages',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const team =
        await Team.findById(
          req.params.teamId
        )
          .populate(
            'messages.sender',
            'name'
          );

      if (!team) {
        return res.status(404).json({
          message: 'Team not found'
        });
      }


      const isMember =
        team.members.some(
          member =>
            String(member.user) ===
            String(req.user.id)
        );

      if (!isMember) {
        return res.status(403).json({
          message:
            'Only team members can view the chat.'
        });
      }


      res.json(team.messages);

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


// ==========================================
// SEND TEAM CHAT MESSAGE
// ==========================================

router.post(
  '/:teamId/messages',
  protect,
  authorize('student'),
  async (req, res) => {

    try {

      const {
        message
      } = req.body;

      if (
        !message ||
        !message.trim()
      ) {
        return res.status(400).json({
          message:
            'Message cannot be empty.'
        });
      }


      const team =
        await Team.findById(
          req.params.teamId
        );

      if (!team) {
        return res.status(404).json({
          message: 'Team not found'
        });
      }


      const isMember =
        team.members.some(
          member =>
            String(member.user) ===
            String(req.user.id)
        );

      if (!isMember) {
        return res.status(403).json({
          message:
            'Only team members can send messages.'
        });
      }


      team.messages.push({
        sender:
          req.user.id,

        message:
          message.trim()
      });

      await team.save();


      const updatedTeam =
        await Team.findById(
          team._id
        ).populate(
          'messages.sender',
          'name'
        );


      res.json(
        updatedTeam.messages
      );

    } catch (err) {

      res.status(500).json({
        message: 'Server error',
        error: err.message
      });
    }
  }
);


module.exports = router;