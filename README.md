# log-lottery 年会抽奖

## 内网离线部署（Docker 单机）

项目已内置全部静态资源，运行期**不产生任何外网请求**：

| 资源                           | 位置                                                                      |
|------------------------------|-------------------------------------------------------------------------|
| 首页背景 / 新春主题切图（中奖弹窗底图、抽奖按钮、关闭按钮） | `src/assets/images/`（随构建打包）                                             |
| 默认奖品图、默认头像                   | `public/media/`（固定路径，避免重建后哈希变化导致已保存数据失效）                                |
| 默认背景音乐                       | `public/media/*.mp3`                                                    |
| 人员导入 Excel 模板                | `src/assets/templates/roster-template.xlsx`（构建时作为资源输出，导入与「下载模板」均读取本地文件） |

构建镜像（在可联网的构建机上执行）：

```bash
docker build -t log-lottery:latest .
```

启动（内网单机）：

```bash
docker run -d --name lottery -p 80:80 --restart always log-lottery:latest
```

访问 `http://<内网IP>/` 会自动跳转到 `/log-lottery/`。

若内网机器无法联网拉取镜像，可在构建机执行 `docker save log-lottery:latest -o lottery.tar`，拷贝到内网机器后
`docker load -i lottery.tar`。

### 使用提示

- 抽奖数据保存在浏览器 localStorage / IndexedDB 中。建议固定使用同一台机器、同一个浏览器，活动前用「导出结果」备份一次。
- 如需换机器，可在配置页导出 Excel，再到新机器导入。
- 为避免浏览器缓存旧版本，发版后刷新页面即可（`index.html` 已配置不缓存）。

## 本地开发

```bash
pnpm install
pnpm dev
```

## 打包命令

```cmd

pnpm run build:file

tar -a -c -f $env:SIRPHO_DOCUMENT\log-lottery\dist-file\dist.zip --exclude=dist.zip -C $env:SIRPHO_DOCUMENT\log-lottery\dist-file .

scp "$env:SIRPHO_DOCUMENT\log-lottery\dist-file\dist.zip" jenkins@192.200.2.90:/usr/share/nginx/html/10.254.9.208/lottery

ssh jenkins@192.200.2.90

cd /usr/share/nginx/html/10.254.9.208/lottery

rm -rf ./assets ./css dog.svg  index.html  ./js  ./mp3  ./png  sw.js  vite.svg  ./wav

unzip /usr/share/nginx/html/10.254.9.208/lottery/dist.zip

```

## 发布docker

### 一键打包部署包

```bash
pnpm docker:pack            # 构建前端 + 生成 release/log-lottery-docker.zip
pnpm docker:pack:fast       # 跳过构建，用现有 dist 重新打包
```

也可以直接执行脚本（Windows 用 Git Bash）：

```bash
bash scripts/build-docker-package.sh
```

产物 `release/log-lottery-docker.zip` 解压后是：

```
log-lottery/
  dist/          前端静态文件
  Dockerfile     仅 nginx，服务器无需 Node
  nginx.conf
  README.txt
```

拿到服务器上：

```bash
unzip log-lottery-docker.zip && cd log-lottery
docker build -t log-lottery:2.0 .
docker run -d --name log-lottery -p 8080:80 --restart=always log-lottery:2.0
# 访问 http://<服务器IP>:8080/log-lottery/
```

### 从源码构建镜像（需联网）

> 现在 Dockerfile 直接从源码构建镜像，无需先上传 dist 目录。

```
docker build -t lottery:latest -f Dockerfile .
docker tag lottery:latest sirpho/lottery:latest
docker tag lottery:latest sirpho/lottery:2.1

docker push sirpho/lottery:latest
docker push sirpho/lottery:2.1

```
