# Project Selection Criteria and Justification

This document describes the criteria considered during the selection and development of the Project Team Formation Portal for the Software Engineering course. The project focuses on simplifying the process of forming student teams for academic projects and hackathons. The selection emphasises practical relevance, availability of suitable engineering technologies, scalability, and measurable evaluation of the implemented features.

## Time-to-value

The primary objective of the project is to develop a functional application that addresses the difficulties students face while finding suitable teammates and organising project groups.

We prioritise the development of meaningful features that provide practical value to students and teachers. The application was developed incrementally, focusing on core functionalities before integrating additional team collaboration features.

The major development objectives included:

- Implement user registration, login, and profile management.
- Enable teachers to create and publish project or hackathon posts.
- Allow students to create teams and browse available teams.
- Implement join requests, invitations, and membership management.
- Provide notifications and team messaging functionalities.

The focus was to develop a working application that demonstrates the complete team formation process rather than limiting the project to a static prototype.

### CI/CD

Continuous Integration and Continuous Delivery (CI/CD) are software engineering practices that help automate the processes of building, testing, and delivering software.

For this project, GitHub was used for maintaining and managing the project source code. The application was developed and tested locally using Visual Studio Code, with the frontend and backend running as separate components.

The implemented development workflow involved:

- Maintaining frontend and backend source code.
- Managing project dependencies through `package.json` and `package-lock.json`.
- Testing application features on localhost.
- Updating the project repository with the latest source code and documentation.

An automated CI/CD pipeline was not implemented as part of the current project. However, the existing GitHub repository provides a foundation for introducing automated testing and deployment in future development.

## Heuristics

### 1. Relevance

> Contextual relevance: The problem affects students who need to form teams for academic projects, hackathons, and collaborative activities.

Students often face difficulties in finding teammates with suitable technical skills, identifying available project opportunities, and coordinating with other students to form teams.

The Project Team Formation Portal addresses these challenges by providing a centralised platform where:

- Teachers can publish project and hackathon opportunities.
- Students can view available project posts.
- Students can create teams based on project requirements.
- Students can browse existing teams and submit join requests.
- Team leaders can manage join requests and invite other students.
- Team members can communicate through the integrated team messaging functionality.

The project is directly relevant to the academic environment and provides a practical solution to a common student collaboration problem.

### 2. Engine Availability

This is an engineering-oriented project that focuses on developing a practical web application using established technologies and frameworks.

The selected technologies provide the necessary functionality for implementing the core requirements without developing fundamental algorithms from scratch.

The major technologies used include:

- **React.js:** Used to develop the frontend and user interface.
- **Node.js:** Provides the JavaScript runtime environment for the backend.
- **Express.js:** Used to implement backend APIs and application routes.
- **MongoDB:** Used to store user profiles, project posts, teams, notifications, and related application data.
- **Mongoose:** Used for database schemas, models, and interactions with MongoDB.
- **JWT (JSON Web Token):** Used for authentication and protected API access.
- **bcryptjs:** Used for password hashing.
- **GitHub:** Used for source code management and project version control.
- **Visual Studio Code:** Used as the primary development environment.

These technologies provide a suitable foundation for implementing the required application features and maintaining a modular frontend-backend architecture.

### 3. Scalability

The Project Team Formation Portal is designed with the possibility of supporting a larger number of students, teachers, project opportunities, and teams in the future.

Scalability can be considered in the following contexts:

1. **Functional Scalability:** Additional features such as advanced team matching, skill-based recommendations, improved search and filtering, and calendar integration can be introduced in future versions.

2. **User Scalability:** The application can be extended to support multiple departments, academic institutions, and larger student communities.

3. **Technical Scalability:** The separation of frontend and backend components, along with the use of MongoDB and REST APIs, provides a foundation for future improvements in application architecture and deployment.

The current implementation demonstrates the core functionalities locally. Large-scale deployment and performance under heavy user traffic remain future development considerations.

### 4. Evaluation Criterion

> **Evaluation criterion: How will we know the solution works?**

The effectiveness of the Project Team Formation Portal is evaluated through functional testing of its major features.

The application was tested on localhost to verify that the implemented functionalities operate as expected.

The main evaluation criteria include:

- **Authentication:** Users should be able to register and log in using valid credentials.
- **Profile Management:** Students and teachers should be able to view and update their respective profile information.
- **Project Management:** Teachers should be able to create project or hackathon posts, and students should be able to view available posts.
- **Team Formation:** Students should be able to create teams from project posts and browse available teams.
- **Membership Management:** Students should be able to submit join requests, while team leaders should be able to accept or reject requests.
- **Invitations:** Team leaders should be able to invite students, and invited students should be able to accept or reject invitations.
- **Notifications:** Relevant users should receive notifications for supported application events and be able to mark notifications as read.
- **Team Communication:** Team members should be able to access team messages and exchange messages within their teams.

These functional checks help establish whether the application meets its primary requirements and provides the intended team formation and collaboration facilities.

### 5. Higher-order Goal

The Project Team Formation Portal supports the broader goal of improving collaboration and teamwork within the academic environment.

Although its primary purpose is to simplify team formation, the project also encourages:

1. **Collaborative Learning:** Students can connect with others who have complementary technical skills and interests.
2. **Skill Development:** Students can participate in projects that expose them to different technologies and areas of expertise.
3. **Efficient Coordination:** Centralised project posts, team management, notifications, and messaging reduce the need for disconnected communication channels.
4. **Academic Collaboration:** Teachers can publish project opportunities and make them accessible to interested students.

These objectives provide a broader purpose for the application while remaining connected to its primary software engineering requirements.

## Conclusion

The Project Team Formation Portal was selected because it addresses a relevant problem within the academic environment and can be implemented using established web development technologies. Its development focuses on practical functionality, including authentication, project posting, team creation, membership management, notifications, and team communication.

The use of React.js, Node.js, Express.js, and MongoDB provides a suitable technical foundation for the application. Its implemented features were tested locally, while additional capabilities such as automated CI/CD, large-scale deployment, and advanced team matching remain possible areas for future development.
