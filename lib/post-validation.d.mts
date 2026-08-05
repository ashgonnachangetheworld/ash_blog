export const POST_ID_PATTERN: RegExp;
export function validatePost<T>(post: T, source?: string, allowedCategoryPaths?: Iterable<string>): T;
