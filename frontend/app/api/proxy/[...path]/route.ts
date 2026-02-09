// This file catches all routes under /api/proxy/*
// It's a catch-all route that forwards requests to the backend
// The actual implementation is in the main route.ts file

// We're using a catch-all route to handle all paths under /api/proxy
// This file is just a placeholder to ensure Next.js recognizes the dynamic route
// The real logic is in the route.ts file in the same directory

// Export a handler that redirects to the main route
export { 
  GET,
  POST,
  PUT,
  DELETE,
  PATCH
} from './route';