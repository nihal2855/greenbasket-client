export async function apiFetch(path, options = {}) {
    const { body, headers = {}, ...rest } = options;
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

    const res = await fetch(path, {
        credentials: "include",
        headers: {
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...headers,
        },
        body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
        ...rest,
    });

    const text = await res.text();
    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { message: text };
        }
    }

    if (!res.ok) {
        const error = new Error(data?.message || `Request failed with status ${res.status}`);
        error.status = res.status;
        error.data = data;
        throw error;
    }

    return data;
}
