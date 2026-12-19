export function formatTimestamp(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatFullTimestamp(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
}

export function truncateMiddle(value, maxLength = 56) {
  if (!value || value.length <= maxLength) return value || '';
  const keep = Math.floor((maxLength - 3) / 2);
  return `${value.slice(0, keep)}...${value.slice(value.length - keep)}`;
}

export function isSuccessStatus(status) {
  return status >= 200 && status < 300;
}

export const HTTP_STATUS_NAMES = {
  200: 'OK',
  201: 'Created',
  202: 'Accepted',
  204: 'No Content',
  301: 'Moved Permanently',
  302: 'Found',
  304: 'Not Modified',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  408: 'Request Timeout',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

export function getStatusDetails(response) {
  if (!response || response.status === undefined || response.status === null) {
    return {
      status: null,
      message: '—',
      fullMessage: '—',
      apiMessage: '',
      standardName: '',
      isSuccess: false,
    };
  }

  const status = Number(response.status);
  const isSuccess = isSuccessStatus(status);
  const standardName = HTTP_STATUS_NAMES[status] || (isSuccess ? 'OK' : 'Error');

  // Extract custom API message if present
  let apiMessage = '';
  if (response.data && typeof response.data === 'object') {
    apiMessage =
      response.data.message ||
      response.data.status_message ||
      response.data.error ||
      response.data.detail ||
      '';
  } else if (typeof response.data === 'string' && response.data.trim()) {
    apiMessage = response.data.trim();
  } else if (response.statusText) {
    apiMessage = response.statusText;
  }

  if (typeof apiMessage === 'object') {
    try {
      apiMessage = JSON.stringify(apiMessage);
    } catch {
      apiMessage = String(apiMessage);
    }
  }

  let message = '';
  let fullMessage = '';

  if (isSuccess) {
    message = standardName;
    fullMessage =
      apiMessage && apiMessage.toLowerCase() !== 'success'
        ? `${standardName} (${apiMessage})`
        : standardName;
  } else {
    if (apiMessage) {
      let trimmedApiMsg = String(apiMessage).trim();
      trimmedApiMsg = trimmedApiMsg.replace(new RegExp(`^${status}\\s*[:-]?\\s*`, 'i'), '');

      const lowerApi = trimmedApiMsg.toLowerCase();
      const lowerStd = standardName.toLowerCase();

      if (lowerApi === lowerStd) {
        message = standardName;
      } else {
        message = trimmedApiMsg || standardName;
      }
      fullMessage =
        trimmedApiMsg && trimmedApiMsg.toLowerCase() !== lowerStd
          ? `${standardName}: ${trimmedApiMsg}`
          : standardName;
    } else {
      message = standardName;
      fullMessage = standardName;
    }
  }

  return {
    status,
    message,
    fullMessage,
    apiMessage,
    standardName,
    isSuccess,
  };
}

export function statusLabel(status) {
  if (!status) return 'Unknown';
  if (isSuccessStatus(status)) return `${status} OK`;
  if (status >= 400 && status < 500) return `${status} Client Error`;
  if (status >= 500) return `${status} Server Error`;
  return String(status);
}

export async function copyToClipboard(text) {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  return false;
}

export function safeStringify(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
