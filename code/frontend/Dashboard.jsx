import React, {
  useEffect,
  useState
} from 'react';


function Dashboard({
  user,
  onEditProfile,
  onLogout
}) {

  const [view, setView] =
    useState('home');


  const [posts, setPosts] =
    useState([]);

  const [myTeams, setMyTeams] =
    useState([]);

  const [availableTeams, setAvailableTeams] =
    useState([]);

  const [members, setMembers] =
    useState([]);

  const [notifications, setNotifications] =
    useState([]);


  const [message, setMessage] =
    useState('');


  // CREATE TEAM

  const [createTeamPost, setCreateTeamPost] =
    useState(null);

  const [teamName, setTeamName] =
    useState('');

  const [teamDescription, setTeamDescription] =
    useState('');

  const [teamSkills, setTeamSkills] =
    useState('');


  // INVITE MEMBER

  const [inviteTeam, setInviteTeam] =
    useState('');

  const [inviteMember, setInviteMember] =
    useState('');


  // CHAT

  const [chatTeam, setChatTeam] =
    useState(null);

  const [chatMessages, setChatMessages] =
    useState([]);

  const [chatInput, setChatInput] =
    useState('');


  // TEACHER POST

  const [postTitle, setPostTitle] =
    useState('');

  const [postType, setPostType] =
    useState('Hackathon');

  const [postDescription, setPostDescription] =
    useState('');

  const [postSkills, setPostSkills] =
    useState('');


  const token =
    localStorage.getItem('token');


  // ==========================================
  // API HELPER
  // ==========================================

  const apiFetch = async (
    url,
    options = {}
  ) => {

    return fetch(
      `http://localhost:5000${url}`,
      {
        ...options,

        headers: {
          'Content-Type':
            'application/json',

          Authorization:
            `Bearer ${token}`,

          ...(options.headers || {})
        }
      }
    );
  };


  // ==========================================
  // LOAD POSTS
  // ==========================================

  const loadPosts = async () => {

    const response =
      await apiFetch(
        '/api/posts'
      );

    if (response.ok) {

      const data =
        await response.json();

      setPosts(data);
    }
  };


  // ==========================================
  // LOAD MY TEAMS
  // ==========================================

  const loadMyTeams = async () => {

    if (
      user.role !== 'student'
    ) {
      return;
    }

    const response =
      await apiFetch(
        '/api/teams/mine'
      );

    if (response.ok) {

      const data =
        await response.json();

      setMyTeams(data);
    }
  };


  // ==========================================
  // LOAD AVAILABLE TEAMS
  // ==========================================

  const loadAvailableTeams = async () => {

    if (
      user.role !== 'student'
    ) {
      return;
    }

    const response =
      await apiFetch(
        '/api/teams/available'
      );

    if (response.ok) {

      const data =
        await response.json();

      setAvailableTeams(data);
    }
  };


  // ==========================================
  // LOAD MEMBERS
  // ==========================================

  const loadMembers = async () => {

    if (
      user.role !== 'student'
    ) {
      return;
    }

    const response =
      await apiFetch(
        '/api/teams/members'
      );

    if (response.ok) {

      const data =
        await response.json();

      setMembers(data);
    }
  };


  // ==========================================
  // LOAD NOTIFICATIONS
  // ==========================================

  const loadNotifications = async () => {

    const response =
      await apiFetch(
        '/api/notifications'
      );

    if (response.ok) {

      const data =
        await response.json();

      setNotifications(data);
    }
  };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    loadPosts();

    loadNotifications();

    if (
      user.role === 'student'
    ) {

      loadMyTeams();
      loadAvailableTeams();
      loadMembers();

    }

  }, []);


  // ==========================================
  // JOIN TEAM
  // ==========================================

  const handleJoin = async (
    teamId
  ) => {

    setMessage('');

    const response =
      await apiFetch(
        `/api/teams/${teamId}/join`,
        {
          method: 'POST'
        }
      );

    const data =
      await response.json();

    setMessage(
      data.message
    );

    if (response.ok) {

      loadAvailableTeams();
      loadNotifications();

    }
  };


  // ==========================================
  // CREATE TEAM
  // ==========================================

  const handleCreateTeam =
    async (e) => {

      e.preventDefault();

      setMessage('');

      if (!createTeamPost) {
        return;
      }


      const skills =
        teamSkills
          .split(',')
          .map(
            skill =>
              skill.trim()
          )
          .filter(
            skill =>
              skill !== ''
          );


      const response =
        await apiFetch(
          `/api/teams/from-post/${createTeamPost._id}`,
          {
            method: 'POST',

            body:
              JSON.stringify({

                name:
                  teamName,

                description:
                  teamDescription,

                requiredSkills:
                  skills

              })
          }
        );


      const data =
        await response.json();


      setMessage(
        data.message
      );


      if (response.ok) {

        setCreateTeamPost(null);

        setTeamName('');
        setTeamDescription('');
        setTeamSkills('');

        await loadMyTeams();
        await loadAvailableTeams();
        await loadNotifications();

      }
    };


  // ==========================================
  // NOTIFICATION ACTION
  // ==========================================

  const handleNotificationAction =
    async (
      notification,
      action
    ) => {


      // TEAM INVITATION

      if (
        notification.type ===
        'team_invite'
      ) {

        await apiFetch(
          `/api/teams/${notification.relatedTeam._id}/invites/${user._id}`,
          {

            method: 'PUT',

            body:
              JSON.stringify({
                action
              })

          }
        );
      }


      // JOIN REQUEST

      if (
        notification.type ===
        'join_request'
      ) {

        const requesterId =
          notification.actor?._id;


        if (requesterId) {

          await apiFetch(
            `/api/teams/${notification.relatedTeam._id}/requests/${requesterId}`,
            {

              method: 'PUT',

              body:
                JSON.stringify({
                  action
                })

            }
          );
        }
      }


      await loadNotifications();

      await loadMyTeams();

      await loadAvailableTeams();
    };


  // ==========================================
  // MARK NOTIFICATION READ
  // ==========================================

  const markRead =
    async (id) => {

      await apiFetch(
        `/api/notifications/${id}/read`,
        {
          method: 'PUT'
        }
      );

      loadNotifications();
    };


  // ==========================================
  // OPEN TEAM CHAT
  // ==========================================

  const openChat =
    async (team) => {

      setChatTeam(team);

      const response =
        await apiFetch(
          `/api/teams/${team._id}/messages`
        );


      if (response.ok) {

        const data =
          await response.json();

        setChatMessages(data);

      }
    };


  // ==========================================
  // SEND CHAT MESSAGE
  // ==========================================

  const sendMessage =
    async (e) => {

      e.preventDefault();


      if (
        !chatInput.trim() ||
        !chatTeam
      ) {
        return;
      }


      const response =
        await apiFetch(
          `/api/teams/${chatTeam._id}/messages`,
          {

            method: 'POST',

            body:
              JSON.stringify({
                message:
                  chatInput
              })

          }
        );


      if (response.ok) {

        const data =
          await response.json();

        setChatMessages(data);

        setChatInput('');
      }
    };


  // ==========================================
  // SEND INVITE
  // ==========================================

  const sendInvite =
    async () => {

      if (
        !inviteTeam ||
        !inviteMember
      ) {

        setMessage(
          'Select a team and a member.'
        );

        return;
      }


      const response =
        await apiFetch(
          `/api/teams/${inviteTeam}/invite/${inviteMember}`,
          {
            method: 'POST'
          }
        );


      const data =
        await response.json();


      setMessage(
        data.message
      );


      if (response.ok) {

        setInviteMember('');

        loadNotifications();
      }
    };


  // ==========================================
  // PUBLISH TEACHER POST
  // ==========================================

  const publishPost =
    async (e) => {

      e.preventDefault();

      setMessage('');


      const skills =
        postSkills
          .split(',')
          .map(
            skill =>
              skill.trim()
          )
          .filter(
            skill =>
              skill !== ''
          );


      const response =
        await apiFetch(
          '/api/posts',
          {

            method: 'POST',

            body:
              JSON.stringify({

                title:
                  postTitle,

                type:
                  postType,

                description:
                  postDescription,

                requiredSkills:
                  skills

              })

          }
        );


      const data =
        await response.json();


      setMessage(
        data.message
      );


      if (response.ok) {

        setPostTitle('');

        setPostDescription('');

        setPostSkills('');

        setPostType(
          'Hackathon'
        );

        await loadPosts();

        await loadNotifications();

      }
    };


  // ==========================================
  // LEADER TEAMS
  // ==========================================

  const leaderTeams =
    myTeams.filter(
      team =>
        String(
          team.leader?._id
        ) ===
        String(user._id)
    );


  const isTeamLeader =
    leaderTeams.length > 0;


  // ==========================================
  // UNREAD COUNT
  // ==========================================

  const unreadCount =
    notifications.filter(
      notification =>
        !notification.read
    ).length;


  // ==========================================
  // PROFILE
  // ==========================================

  const renderProfile =
    () => (

      <section className="profile-summary">

        <div className="profile-avatar">

          {user.profilePicture
            ? (

              <img
                src={
                  user.profilePicture
                }
                alt="Profile"
              />

            )
            : (

              user.name
                ? user.name
                    .charAt(0)
                    .toUpperCase()
                : 'U'

            )}

        </div>


        <div className="profile-summary-info">

          <h2>
            {user.name}
          </h2>

          <p>
            {user.email}
          </p>

          <p>
            {user.department}
          </p>


          {user.role === 'student' && (

            <>

              <p>
                CGPA:
                {' '}
                {user.cgpa}
              </p>

              <p>
                Skills:
                {' '}
                {user.skills?.join(', ')}
              </p>

            </>

          )}


          {user.role === 'teacher' && (

            <>

              <p>
                {user.designation}
              </p>

              <p>
                Expertise:
                {' '}
                {user.expertise?.join(', ')}
              </p>

            </>

          )}

        </div>


        <button
          className="edit-button"
          onClick={onEditProfile}
        >
          Edit Profile
        </button>

      </section>

    );


  // ==========================================
  // STUDENT OPTIONS
  // ==========================================

  const renderStudentOptions =
    () => (

      <section className="dashboard-grid">

        <button
          className="dashboard-option"
          onClick={() =>
            setView('join')
          }
        >

          <h3>
            Join a Team
          </h3>

          <p>
            Browse available teams
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('myteams')
          }
        >

          <h3>
            My Teams
          </h3>

          <p>
            {myTeams.length}
            {' '}
            team(s)
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('feed')
          }
        >

          <h3>
            Feed
          </h3>

          <p>
            Hackathons and projects
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('calendar')
          }
        >

          <h3>
            Calendar
          </h3>

          <p>
            Coming Soon
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('notifications')
          }
        >

          <h3>
            Notifications
          </h3>

          <p>
            {unreadCount}
            {' '}
            unread
          </p>

        </button>


        <button
          className="dashboard-option"
          disabled={!isTeamLeader}
          title={
            !isTeamLeader
              ? 'Only team leaders can invite members.'
              : ''
          }
          onClick={() =>
            setView('invite')
          }
        >

          <h3>
            Invite a Member
          </h3>

          <p>
            {isTeamLeader
              ? 'Invite students to your team'
              : 'Only team leaders'}
          </p>

        </button>

      </section>

    );


  // ==========================================
  // TEACHER OPTIONS
  // ==========================================

  const renderTeacherOptions =
    () => (

      <section className="dashboard-grid teacher-grid">

        <button
          className="dashboard-option"
          onClick={() =>
            setView('post')
          }
        >

          <h3>
            Post
          </h3>

          <p>
            Create hackathon/project post
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('feed')
          }
        >

          <h3>
            Feed
          </h3>

          <p>
            View published posts
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('calendar')
          }
        >

          <h3>
            Calendar
          </h3>

          <p>
            Coming Soon
          </p>

        </button>


        <button
          className="dashboard-option"
          onClick={() =>
            setView('notifications')
          }
        >

          <h3>
            Notifications
          </h3>

          <p>
            {unreadCount}
            {' '}
            unread
          </p>

        </button>

      </section>

    );


  // ==========================================
  // JOIN TEAM
  // ==========================================

  const renderJoin =
    () => (

      <section className="feature-section">

        <div className="section-heading">

          <h2>
            Available Teams
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        {availableTeams.length === 0 ? (

          <p className="empty-message">
            No teams available currently.
          </p>

        ) : (

          <div className="card-list">

            {availableTeams.map(
              team => (

                <div
                  className="feature-card"
                  key={team._id}
                >

                  <h3>
                    {team.name}
                  </h3>

                  <p>
                    {team.description}
                  </p>

                  <p>
                    <strong>
                      Leader:
                    </strong>
                    {' '}
                    {team.leader?.name}
                  </p>

                  <p>
                    <strong>
                      Skills:
                    </strong>
                    {' '}
                    {team.requiredSkills?.join(', ') ||
                      'Not specified'}
                  </p>

                  <p>
                    <strong>
                      Related:
                    </strong>
                    {' '}
                    {team.post?.title}
                  </p>


                  <button
                    className="primary-small-button"
                    onClick={() =>
                      handleJoin(
                        team._id
                      )
                    }
                  >
                    Send Join Request
                  </button>

                </div>

              )
            )}

          </div>

        )}

      </section>

    );


  // ==========================================
  // MY TEAMS
  // ==========================================

  const renderMyTeams =
    () => (

      <section className="feature-section">

        <div className="section-heading">

          <h2>
            My Teams
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        {myTeams.length === 0 ? (

          <p className="empty-message">
            You have not joined any team yet.
          </p>

        ) : (

          <div className="card-list">

            {myTeams.map(
              team => (

                <div
                  className="feature-card"
                  key={team._id}
                >

                  <h3>
                    {team.name}
                  </h3>

                  <p>
                    {team.description}
                  </p>

                  <p>
                    <strong>
                      Leader:
                    </strong>
                    {' '}
                    {team.leader?.name}
                  </p>


                  <div className="team-members">

                    <strong>
                      Members:
                    </strong>

                    {team.members?.map(
                      member => (

                        <span
                          className="member-tag"
                          key={
                            member.user?._id
                          }
                        >
                          {member.user?.name}
                        </span>

                      )
                    )}

                  </div>


                  <button
                    className="primary-small-button"
                    onClick={() =>
                      openChat(team)
                    }
                  >
                    Open Team Chat
                  </button>


                  {chatTeam?._id ===
                    team._id && (

                    <div className="chat-box">

                      <h4>
                        Team Chat
                      </h4>


                      <div className="chat-messages">

                        {chatMessages.length === 0
                          ? (

                            <p className="empty-message">
                              No messages yet.
                            </p>

                          )
                          : (

                            chatMessages.map(
                              chatMessage => (

                                <div
                                  className="chat-message"
                                  key={
                                    chatMessage._id
                                  }
                                >

                                  <strong>
                                    {
                                      chatMessage.sender?.name
                                    }:
                                  </strong>

                                  {' '}

                                  {
                                    chatMessage.message
                                  }

                                </div>

                              )
                            )

                          )}

                      </div>


                      <form
                        className="chat-form"
                        onSubmit={
                          sendMessage
                        }
                      >

                        <input
                          type="text"
                          value={
                            chatInput
                          }
                          placeholder="Type a message..."
                          onChange={(e) =>
                            setChatInput(
                              e.target.value
                            )
                          }
                        />

                        <button
                          type="submit"
                          className="primary-small-button"
                        >
                          Send
                        </button>

                      </form>

                    </div>

                  )}

                </div>

              )
            )}

          </div>

        )}

      </section>

    );


  // ==========================================
  // FEED
  // ==========================================

  const renderFeed =
    () => (

      <section className="feature-section">

        <div className="section-heading">

          <h2>
            Feed
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        {posts.length === 0 ? (

          <p className="empty-message">
            No projects or hackathons available currently.
          </p>

        ) : (

          <div className="card-list">

            {posts.map(
              post => (

                <div
                  className="feature-card"
                  key={post._id}
                >

                  <div className="post-header">

                    <div>

                      <h3>
                        {post.title}
                      </h3>

                      <p>
                        Posted by:
                        {' '}
                        {post.teacher?.name}
                      </p>

                    </div>


                    <span className="type-badge">
                      {post.type}
                    </span>

                  </div>


                  <p>
                    {post.description}
                  </p>


                  <p>
                    <strong>
                      Required Skills:
                    </strong>
                    {' '}
                    {post.requiredSkills?.join(', ') ||
                      'Not specified'}
                  </p>


                  {user.role === 'student' && (

                    <button
                      className="primary-small-button"
                      onClick={() =>
                        setCreateTeamPost(
                          post
                        )
                      }
                    >
                      Create a Team
                    </button>

                  )}


                  {createTeamPost?._id ===
                    post._id && (

                    <form
                      className="inline-form"
                      onSubmit={
                        handleCreateTeam
                      }
                    >

                      <h4>
                        Create Team
                      </h4>


                      <label>
                        Team Name
                      </label>

                      <input
                        type="text"
                        value={
                          teamName
                        }
                        onChange={(e) =>
                          setTeamName(
                            e.target.value
                          )
                        }
                        required
                      />


                      <label>
                        Description
                      </label>

                      <textarea
                        value={
                          teamDescription
                        }
                        onChange={(e) =>
                          setTeamDescription(
                            e.target.value
                          )
                        }
                        required
                      />


                      <label>
                        Required Skills
                      </label>

                      <input
                        type="text"
                        value={
                          teamSkills
                        }
                        placeholder="Python, React, ML"
                        onChange={(e) =>
                          setTeamSkills(
                            e.target.value
                          )
                        }
                      />


                      <div className="form-buttons">

                        <button
                          type="submit"
                          className="primary-small-button"
                        >
                          Create Team
                        </button>


                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() =>
                            setCreateTeamPost(
                              null
                            )
                          }
                        >
                          Cancel
                        </button>

                      </div>

                    </form>

                  )}

                </div>

              )
            )}

          </div>

        )}

      </section>

    );


  // ==========================================
  // INVITE MEMBER
  // ==========================================

  const renderInvite =
    () => (

      <section className="feature-section">

        <div className="section-heading">

          <h2>
            Invite a Member
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        {!isTeamLeader ? (

          <p className="empty-message">
            Only team leaders can invite members.
          </p>

        ) : (

          <div className="invite-panel">

            <label>
              Select Your Team
            </label>

            <select
              value={inviteTeam}
              onChange={(e) =>
                setInviteTeam(
                  e.target.value
                )
              }
            >

              <option value="">
                Select a team
              </option>


              {leaderTeams.map(
                team => (

                  <option
                    value={team._id}
                    key={team._id}
                  >
                    {team.name}
                  </option>

                )
              )}

            </select>


            <label>
              Select Member
            </label>

            <select
              value={inviteMember}
              onChange={(e) =>
                setInviteMember(
                  e.target.value
                )
              }
            >

              <option value="">
                Select a member
              </option>


              {members.map(
                member => (

                  <option
                    value={member._id}
                    key={member._id}
                  >
                    {member.name}
                    {' — '}
                    {member.skills?.join(', ') ||
                      'No skills listed'}
                  </option>

                )
              )}

            </select>


            <button
              className="primary-small-button"
              onClick={
                sendInvite
              }
            >
              Send Invite
            </button>


            <div className="member-list">

              {members.map(
                member => (

                  <div
                    className="member-card"
                    key={member._id}
                  >

                    <div className="profile-avatar small-avatar">

                      {member.profilePicture
                        ? (

                          <img
                            src={
                              member.profilePicture
                            }
                            alt="Profile"
                          />

                        )
                        : (

                          member.name
                            ?.charAt(0)
                            .toUpperCase()

                        )}

                    </div>


                    <div>

                      <h4>
                        {member.name}
                      </h4>

                      <p>
                        {member.department}
                      </p>

                      <p>
                        Skills:
                        {' '}
                        {member.skills?.join(', ') ||
                          'No skills listed'}
                      </p>

                    </div>

                  </div>

                )
              )}

            </div>

          </div>

        )}

      </section>

    );


  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  const renderNotifications =
    () => (

      <section className="feature-section">

        <div className="section-heading">

          <h2>
            Notifications
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        {notifications.length === 0 ? (

          <p className="empty-message">
            No notifications currently.
          </p>

        ) : (

          <div className="notification-list">

            {notifications.map(
              notification => (

                <div
                  className={
                    `notification-card ${
                      notification.read
                        ? ''
                        : 'unread'
                    }`
                  }
                  key={
                    notification._id
                  }
                >

                  <div>

                    <p>
                      {notification.message}
                    </p>

                    <small>
                      {
                        new Date(
                          notification.createdAt
                        ).toLocaleString()
                      }
                    </small>

                  </div>


                  <div className="notification-actions">

                    {notification.type ===
                      'team_invite' && (

                      <>

                        <button
                          className="accept-button"
                          onClick={() =>
                            handleNotificationAction(
                              notification,
                              'accept'
                            )
                          }
                        >
                          Accept
                        </button>


                        <button
                          className="reject-button"
                          onClick={() =>
                            handleNotificationAction(
                              notification,
                              'reject'
                            )
                          }
                        >
                          Reject
                        </button>

                      </>

                    )}


                    {notification.type ===
                      'join_request' && (

                      <>

                        <button
                          className="accept-button"
                          onClick={() =>
                            handleNotificationAction(
                              notification,
                              'accept'
                            )
                          }
                        >
                          Accept
                        </button>


                        <button
                          className="reject-button"
                          onClick={() =>
                            handleNotificationAction(
                              notification,
                              'reject'
                            )
                          }
                        >
                          Reject
                        </button>

                      </>

                    )}


                    {!notification.read && (

                      <button
                        className="secondary-button"
                        onClick={() =>
                          markRead(
                            notification._id
                          )
                        }
                      >
                        Mark Read
                      </button>

                    )}

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </section>

    );


  // ==========================================
  // TEACHER POST
  // ==========================================

  const renderPost =
    () => (

      <section className="feature-section">

        <div className="section-heading">

          <h2>
            Create a Post
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        <form
          className="post-form"
          onSubmit={
            publishPost
          }
        >

          <label>
            Title
          </label>

          <input
            type="text"
            value={
              postTitle
            }
            placeholder="AI Innovation Hackathon"
            onChange={(e) =>
              setPostTitle(
                e.target.value
              )
            }
            required
          />


          <label>
            Type
          </label>

          <select
            value={
              postType
            }
            onChange={(e) =>
              setPostType(
                e.target.value
              )
            }
          >

            <option value="Hackathon">
              Hackathon
            </option>

            <option value="Project">
              Project
            </option>

          </select>


          <label>
            Description
          </label>

          <textarea
            value={
              postDescription
            }
            placeholder="Describe the hackathon or project..."
            onChange={(e) =>
              setPostDescription(
                e.target.value
              )
            }
            required
          />


          <label>
            Required Skills
          </label>

          <input
            type="text"
            value={
              postSkills
            }
            placeholder="Python, ML, React"
            onChange={(e) =>
              setPostSkills(
                e.target.value
              )
            }
          />


          <button
            type="submit"
            className="primary-button"
          >
            Publish Post
          </button>

        </form>

      </section>

    );


  // ==========================================
  // CALENDAR
  // ==========================================

  const renderCalendar =
    () => (

      <section
        className="feature-section coming-soon-section"
      >

        <div className="section-heading">

          <h2>
            Calendar
          </h2>

          <button
            className="back-button"
            onClick={() =>
              setView('home')
            }
          >
            Back
          </button>

        </div>


        <div className="coming-soon-box">

          <h2>
            Coming Soon
          </h2>

          <p>
            Calendar functionality will be added in a future version.
          </p>

        </div>

      </section>

    );


  // ==========================================
  // CONTENT
  // ==========================================

  const renderContent =
    () => {

      if (
        view === 'home'
      ) {

        return (
          user.role === 'student'
            ? renderStudentOptions()
            : renderTeacherOptions()
        );
      }


      if (
        view === 'join'
      ) {
        return renderJoin();
      }


      if (
        view === 'myteams'
      ) {
        return renderMyTeams();
      }


      if (
        view === 'feed'
      ) {
        return renderFeed();
      }


      if (
        view === 'invite'
      ) {
        return renderInvite();
      }


      if (
        view === 'notifications'
      ) {
        return renderNotifications();
      }


      if (
        view === 'calendar'
      ) {
        return renderCalendar();
      }


      if (
        view === 'post'
      ) {
        return renderPost();
      }


      return null;
    };


  // ==========================================
  // MAIN UI
  // ==========================================

  return (

    <div className="dashboard-page">

      <header className="dashboard-header">

        <div>

          <h1>
            Project Team Formation Portal
          </h1>

          <p>
            {user.role === 'student'
              ? 'Student Dashboard'
              : 'Teacher Dashboard'}
          </p>

        </div>


        <button
          className="logout-button"
          onClick={onLogout}
        >
          Logout
        </button>

      </header>


      <main className="dashboard-content">

        {renderProfile()}


        {message && (

          <p className="dashboard-message">
            {message}
          </p>

        )}


        {renderContent()}

      </main>


      <footer className="dashboard-footer">

        <p>
          Developed by
        </p>

        <p>
          Shreyansh • Akshin • Chandan • Ayush
        </p>

      </footer>

    </div>

  );
}


export default Dashboard;