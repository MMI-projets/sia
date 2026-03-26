function safeParseJson(text) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isEndpointOrMethodMismatch(response, data) {
  if (response.status === 404 || response.status === 405) {
    return true;
  }

  const message = `${data?.error || ""} ${data?.message || ""}`.toLowerCase();

  return (
    message.includes("endpoint not found") ||
    message.includes("method not allowed") ||
    message.includes("endpoint not found or method not allowed")
  );
}

export async function postJsonWithFallback(endpoints, payload, requestInit = {}) {
  const attemptedEndpoints = [];
  let lastTypeError = null;
  let receivedHttpResponse = false;
  let lastServerFailure = null;

  for (const endpoint of endpoints) {
    attemptedEndpoints.push(endpoint);

    try {
      const headers = {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(requestInit.headers || {}),
      };
      const response = await fetch(endpoint, {
        ...requestInit,
        method: requestInit.method || "POST",
        headers,
        body: JSON.stringify(payload),
      });
      receivedHttpResponse = true;

      const text = await response.text();
      const data = safeParseJson(text);

      if (isEndpointOrMethodMismatch(response, data)) {
        continue;
      }

      if (response.status >= 500) {
        lastServerFailure = {
          response,
          data,
          attemptedEndpoints,
          allNotFound: false,
        };
        continue;
      }

      return {
        response,
        data,
        attemptedEndpoints,
        allNotFound: false,
      };
    } catch (error) {
      // If one candidate endpoint is unreachable, continue trying the next one.
      if (error instanceof TypeError) {
        lastTypeError = error;
        continue;
      }

      throw error;
    }
  }

  if (lastTypeError && !receivedHttpResponse) {
    throw lastTypeError;
  }

  if (lastServerFailure) {
    return lastServerFailure;
  }

  return {
    response: new Response(null, { status: 404, statusText: "Not Found" }),
    data: null,
    attemptedEndpoints,
    allNotFound: true,
  };
}
