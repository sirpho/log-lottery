# ---- 构建阶段 ----
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# 安装 pnpm（锁定大版本，保证构建可复现）
RUN npm install pnpm@10 -g

# 复制源码（node_modules / dist / .git 已通过 .dockerignore 排除）
COPY . .

# 安装依赖并构建
# 构建产物中的图片、音视频、导入模板均为项目内置资源，运行期不请求外网
RUN pnpm install \
    && pnpm build

# ---- 运行阶段 ----
FROM nginx:1.26

COPY --from=builder /usr/src/app/dist /usr/share/nginx/html/log-lottery
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
