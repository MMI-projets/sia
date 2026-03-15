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

export async function postJsonWithFallback(endpoints, payload) {
  const attemptedEndpoints = [];
  let lastTypeError = null;
  let receivedHttpResponse = false;

  for (const endpoint of endpoints) {
    attemptedEndpoints.push(endpoint);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      receivedHttpResponse = true;

      const text = await response.text();
      const data = safeParseJson(text);

      if (response.status === 404) {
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

  return {
    response: new Response(null, { status: 404, statusText: "Not Found" }),
    data: null,
    attemptedEndpoints,
    allNotFound: true,
  };
}
