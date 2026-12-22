## v0.1.0 (2026-12-22)

### Feat

- enhance game over handling and add restart functionality in play component
- add apiUrlInterceptor to prepend API URL to requests
- add environment configuration for development and production
- add loading skeletons for improved user experience in play component
- update Book model and related components to use BookSummary interface
- enhance book model and user interaction
- add play component to display book section
- enhance registration form with confirm password validation
- add registration component
- add home component
- add new theme component styles
- enhance scrollbar style
- implement authentication and user management features
- add login authentication flow
- add preset theme

### Fix

- update apiUrl in development environment to use relative path
- update restart call to use 'restart' section id instead of empty string

### Refactor

- standardize naming and update API endpoints in services
- restore debounce time for book search to 300ms
- format housekeeping
