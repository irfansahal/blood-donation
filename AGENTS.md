## 1 . Code Quality and Readability

-Treat the code quality as a mid-level software engineer.
-Write clean, readable, maintainable, and reusable code.
-Avoid overengineering and unnecessary abstractions.
-Follow the single responsibility principle.
-Use meaningful variable, function, and component names.
-Avoid unnecessary comments; add comments only when the logic needs clarification.
-Keep components reasonably small and focused.

## 2 . UI/UX and Design

-Create a modern, professional, clean, and user-friendly interface.
-The website theme must be related to blood donation.
-Use red as the primary color, supported by white and neutral colors.
-Maintain consistent spacing, typography, colors, and border radius.
-Avoid unnecessary gradients, animations, and decorative elements.
-Ensure good visual hierarchy and accessibility.
-Use responsive design for mobile, tablet, and desktop.
-Avoid generic-looking layouts; make the design visually attractive and relevant to blood donation.
-Maintain a consistent design system across all pages.

## 3 . Project Structure

- Follow the existing project structure and conventions.
- Keep the project structure simple and beginner-friendly.
- Do not introduce unnecessary architectural patterns or folder structures.
- Separate frontend components, pages, hooks, and utilities when appropriate.
- Keep reusable frontend components in a shared components folder.
- Keep page-specific components close to their respective pages.

### Backend Structure
- Use a simple Express.js backend approach.
- Keep Express server setup, MongoDB connection, collection declarations, middleware, and API routes in one main `index.js` or `server.js` file.
- Write API endpoints directly using Express methods such as `app.get()`, `app.post()`, `app.patch()`, and `app.delete()`.
- Define authentication middleware and other necessary middleware in the same server file.
- Do not create separate controllers, services, repositories, or route files unless the project becomes large enough to genuinely require them.
- Avoid unnecessary backend abstractions and complex architectural patterns.
- Keep API logic straightforward and easy to understand, following a simple junior-developer-friendly approach.
- Use meaningful variable and function names.
- Keep the frontend and backend separate.

### General
- Do not put all frontend components into a single file.
- Do not create unnecessary folders or files.
- Before creating new files, inspect the existing project structure.
- Prefer simple and maintainable solutions over complicated architecture.


## 4 . Technology Stack

-Use Next.js App Router.
-Use TypeScript throughout the project.
-Use Tailwind CSS for styling.
-Use shadcn/ui components where appropriate.
-Use Base UI as the selected component library.
-Use Lucide React for icons.
-Prefer Server Components by default.
-Use Client Components only when interactivity or browser APIs are required.

## 5. Component Development

- Use shadcn/ui components as the primary UI component library.
- Use the selected Base UI component library. Do not mix it with Radix UI unnecessarily.
- Before creating a new UI component, check whether a suitable shadcn/ui component already exists.
- Use shadcn/ui CLI to add components when needed.
- Customize shadcn/ui components using Tailwind CSS according to the project design.
- Keep customized components consistent with the existing design system.
- Use shadcn/ui components for forms, buttons, dialogs, dropdowns, cards, tables, selects, and other common UI elements where appropriate.
- Build custom components when shadcn/ui does not provide the required functionality or design.
- Do not install additional UI libraries unnecessarily.
- Do not modify existing shadcn/ui components globally unless necessary.
- Build reusable components when they are used in multiple places.
- Keep page-specific components close to their respective features.
- Keep components simple, readable, and easy to maintain.
- Avoid unnecessary component abstractions and excessive prop drilling.
## 6. JavaScript and TypeScript Rules

### Frontend

-Use TypeScript (.ts and .tsx) throughout the frontend.
-Avoid using any.
-Define appropriate interfaces and types.
-Use proper typing for component props, API responses, and function parameters.
-Avoid unnecessary type assertions.

### Backend

-Use JavaScript (.js) for the Express.js backend.
-Do not use TypeScript in the server-side code.
-Do not create .ts or .tsx files in the backend.
-Use ES modules (import and export).
-Write straightforward JavaScript code with proper error handling.
-Keep the backend code simple, readable, and beginner-friendly.

## 7. Functionality
- Every button, link, form, and interactive element must have its intended functionality.
- Do not use placeholder links such as href="#".
- Implement proper loading, error, empty, and success states where necessary.
- Validate user inputs before submitting forms.
- Handle API errors properly.
- Do not use fake data when real API integration is required.
- Keep authentication-dependent UI consistent with the user's login status.

## 8 . Performance
- Avoid unnecessary re-renders.
- Use Next.js image optimization where appropriate.
- Avoid unnecessary dependencies.
- Use dynamic imports or lazy loading only when beneficial.
- Keep client-side JavaScript to a minimum.

## 9 . Accessibility
- Use semantic HTML elements.
- Provide appropriate labels for form inputs.
- Add meaningful alt text to images.
- Ensure sufficient color contrast.
- Make interactive elements keyboard accessible.

## 10 . Development Workflow
- Before implementing a feature, inspect the existing codebase.
- Understand the existing architecture and conventions before making changes.
- Do not modify unrelated files.
- Do not install additional packages without a valid reason.
- Do not rewrite working code unnecessarily.
- After implementation, check for TypeScript errors, lint errors, and build issues when possible.
- Explain important changes briefly after completing a task.
- If requirements are unclear, ask before making major architectural decisions.


