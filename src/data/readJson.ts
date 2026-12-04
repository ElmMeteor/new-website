/**
 * 统一读取公开 JSON。网络、HTTP 和 JSON 解析错误分别记录来源，
 * 上层继续使用已有三语错误画面，不向访问者显示内部异常。
 */
export async function readJson(url: string, source: string, request: typeof fetch = fetch): Promise<unknown> {
  let response: Response;
  try {
    // no-cache 要求浏览器重新验证缓存，确保网站维护更新可以及时生效。
    response = await request(url, { cache: "no-cache" });
  } catch (cause) {
    throw new Error("Data request failed: " + source + " (network)", { cause });
  }
  // HTTP 404/500 等通常不会导致 fetch 抛异常，必须检查状态。
  if (!response.ok) throw new Error("Data request failed: " + source + " (HTTP " + response.status + ")");
  try {
    // 未知数据必须再经过相应业务契约验证，不能直接转换成业务类型。
    return await response.json();
  } catch (cause) {
    throw new Error("Invalid JSON: " + source, { cause });
  }
}
