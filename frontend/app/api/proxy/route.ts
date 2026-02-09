import { NextRequest, NextResponse } from 'next/server';

// Environment variable for backend API URL
const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'http://127.0.0.1:8000';

// Extract the path from the URL
function extractPath(request: NextRequest): string {
  // Extract pathname from the request URL
  const { pathname, search } = new URL(request.url);
  // Remove the /api/proxy prefix to get the actual API path
  let path = pathname.replace(/^\/api\/proxy/, '');
  // Ensure the path starts with / if it doesn't already
  if (!path.startsWith('/')) {
    path = '/' + path;
  }
  // Append query parameters if any
  return search ? `${path}${search}` : path;
}

export async function GET(request: NextRequest) {
  try {
    // Extract the path from the URL
    const path = extractPath(request);

    // Construct the full backend URL
    const backendUrl = `${BACKEND_API_URL}${path}`;

    // Debug logging
    console.log('Proxy GET request');
    console.log('Path:', path);
    console.log('Backend URL:', backendUrl);

    // Create new headers object without Next.js internal headers
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      // Skip certain headers that might interfere with the request
      if (!['content-length', 'host', 'x-forwarded-host', 'x-forwarded-for'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });

    // Forward the request to the backend
    const response = await fetch(backendUrl, {
      method: 'GET',
      headers,
    });

    // Debug logging
    console.log('Backend response status:', response.status);

    // Return the response from the backend
    // Check if the response is OK before parsing JSON
    if (response.ok || response.status >= 400) {
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      // For other status codes, return the status directly
      return new NextResponse(null, { status: response.status });
    }
  } catch (error) {
    console.error('Proxy GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from backend' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Extract the path from the URL
    const path = extractPath(request);

    // Construct the full backend URL
    const backendUrl = `${BACKEND_API_URL}${path}`;

    // Debug logging
    console.log('Proxy POST request');
    console.log('Path:', path);
    console.log('Backend URL:', backendUrl);

    // Get the request body
    const body = await request.json();

    // Forward the request to the backend
    // Create new headers object without Next.js internal headers
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      // Skip certain headers that might interfere with the request
      if (!['content-length', 'host', 'x-forwarded-host', 'x-forwarded-for'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });
    // Set content-type explicitly
    headers.set('content-type', 'application/json');

    const response = await fetch(backendUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    // Debug logging
    console.log('Backend response status:', response.status);

    // Return the response from the backend
    // Check if the response is OK before parsing JSON
    if (response.ok || response.status >= 400) {
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      // For other status codes, return the status directly
      return new NextResponse(null, { status: response.status });
    }
  } catch (error) {
    console.error('Proxy POST error:', error);
    return NextResponse.json(
      { error: 'Failed to send data to backend' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Extract the path from the URL
    const path = extractPath(request);

    // Construct the full backend URL
    const backendUrl = `${BACKEND_API_URL}${path}`;

    // Get the request body
    const body = await request.json();

    // Create new headers object without Next.js internal headers
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      // Skip certain headers that might interfere with the request
      if (!['content-length', 'host', 'x-forwarded-host', 'x-forwarded-for'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });
    // Set content-type explicitly
    headers.set('content-type', 'application/json');

    // Forward the request to the backend
    const response = await fetch(backendUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body),
    });

    // Return the response from the backend
    // Check if the response is OK before parsing JSON
    if (response.ok || response.status >= 400) {
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      // For other status codes, return the status directly
      return new NextResponse(null, { status: response.status });
    }
  } catch (error) {
    console.error('Proxy PUT error:', error);
    return NextResponse.json(
      { error: 'Failed to update data on backend' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Extract the path from the URL
    const path = extractPath(request);

    // Construct the full backend URL
    const backendUrl = `${BACKEND_API_URL}${path}`;

    // Create new headers object without Next.js internal headers
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      // Skip certain headers that might interfere with the request
      if (!['content-length', 'host', 'x-forwarded-host', 'x-forwarded-for'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });

    // Forward the request to the backend
    const response = await fetch(backendUrl, {
      method: 'DELETE',
      headers,
    });

    // Return the response from the backend
    if (response.status === 204) {
      // No content to return
      return new Response(null, { status: 204 });
    }

    // Check if the response is OK before parsing JSON
    if (response.ok || response.status >= 400) {
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      // For other status codes, return the status directly
      return new NextResponse(null, { status: response.status });
    }
  } catch (error) {
    console.error('Proxy DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to delete data from backend' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Extract the path from the URL
    const path = extractPath(request);

    // Construct the full backend URL
    const backendUrl = `${BACKEND_API_URL}${path}`;

    // Get the request body
    const body = await request.json();

    // Create new headers object without Next.js internal headers
    const headers = new Headers();
    request.headers.forEach((value, key) => {
      // Skip certain headers that might interfere with the request
      if (!['content-length', 'host', 'x-forwarded-host', 'x-forwarded-for'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });
    // Set content-type explicitly
    headers.set('content-type', 'application/json');

    // Forward the request to the backend
    const response = await fetch(backendUrl, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(body),
    });

    // Return the response from the backend
    // Check if the response is OK before parsing JSON
    if (response.ok || response.status >= 400) {
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      // For other status codes, return the status directly
      return new NextResponse(null, { status: response.status });
    }
  } catch (error) {
    console.error('Proxy PATCH error:', error);
    return NextResponse.json(
      { error: 'Failed to update data on backend' },
      { status: 500 }
    );
  }
}