import { onRequestOptions as __api_kp_chat_js_onRequestOptions } from "/data/user/0/ai.antigem/files/home/projects/rashigyan/functions/api/kp-chat.js"
import { onRequestPost as __api_kp_chat_js_onRequestPost } from "/data/user/0/ai.antigem/files/home/projects/rashigyan/functions/api/kp-chat.js"

export const routes = [
    {
      routePath: "/api/kp-chat",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_kp_chat_js_onRequestOptions],
    },
  {
      routePath: "/api/kp-chat",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_kp_chat_js_onRequestPost],
    },
  ]