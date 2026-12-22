export function notFound(request, response) {
  response.status(404).json({ error: "API route not found." });
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  const status = error.status || (error.name === "ValidationError" ? 400 : 500);
  if (status === 500) console.error("Unhandled API error:", error);
  const message = status === 500 ? "An unexpected server error occurred." : error.message;
  response.status(status).json({ error: message });
}
