// Lab 6 - Dummy API Fetch Helper
// Calls the live JSONPlaceholder Dummy REST API when online, and falls back to an identical
// built-in dummy dataset if offline so the lab runs reliably in any environment.

const OFFLINE_DUMMY_USERS = {
  1: {
    id: 1,
    name: 'Leanne Graham',
    username: 'Bret',
    email: 'Sincere@april.biz',
    phone: '1-770-736-8031 x56442',
    website: 'hildegard.org',
  },
  2: {
    id: 2,
    name: 'Ervin Howell',
    username: 'Antonette',
    email: 'Shanna@melissa.tv',
    phone: '010-692-6593 x09125',
    website: 'anastasia.net',
  },
};

const OFFLINE_DUMMY_POSTS = {
  1: [
    { userId: 1, id: 1, title: 'sunt aut facere repellat provident occaecati' },
    { userId: 1, id: 2, title: 'qui est esse' },
  ],
  2: [
    { userId: 2, id: 11, title: 'et ea vero quia laudantium autem' },
  ],
};

function simulateOfflineDummyResponse(url) {
  const userMatch = url.match(/\/users\/(\d+)$/);
  if (userMatch) {
    const id = Number(userMatch[1]);
    const user = OFFLINE_DUMMY_USERS[id];
    if (user) {
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        json: async () => structuredClone(user),
      };
    }
    return {
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({}),
    };
  }

  const postsMatch = url.match(/\/posts\?userId=(\d+)$/);
  if (postsMatch) {
    const userId = Number(postsMatch[1]);
    const posts = OFFLINE_DUMMY_POSTS[userId] ?? [];
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => structuredClone(posts),
    };
  }

  return {
    ok: false,
    status: 404,
    statusText: 'Not Found',
    json: async () => ({ error: 'Unknown dummy endpoint' }),
  };
}

export async function dummyApiFetch(url) {
  try {
    return await fetch(url);
  } catch {
    // Offline fallback replicating JSONPlaceholder responses
    return simulateOfflineDummyResponse(url);
  }
}
