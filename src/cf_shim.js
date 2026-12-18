// 🔌 로컬 전용 빌드에서 워커의 `cloudflare:workers`를 대신한다(build.mjs의 --alias)
export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }
