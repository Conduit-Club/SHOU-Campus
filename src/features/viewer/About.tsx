import { ArrowUpRight, BookOpen, Github, MessageSquare } from 'lucide-react'
import { project, notes } from '../../content/about'
import { places, rooms, photos } from '../../content/catalog'
import type { Campus } from '../../app/useCampus'
import { Close } from '../../components/Controls'

export function About({ ui }: { ui: Campus }) {
  return (
    <>
      <div className="sheet-heading">
        <h2>关于项目</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <article className="scroll-body about-copy">
        <div className="about-cover">
          <img src="./campus.jpg" alt="" />
          <div>
            <img src="./mark.svg" alt="" width="40" height="40" />
            <h3>{project.name}</h3>
            <span>{project.title}</span>
          </div>
        </div>
        <p>{project.intro}</p>
        <ul className="about-stats">
          <li>
            <strong>{places.length}</strong>室外地点
          </li>
          <li>
            <strong>{rooms.length}</strong>室内场景
          </li>
          <li>
            <strong>{photos.length}</strong>实景对照
          </li>
        </ul>
        <section className="about-meta">
          <div>
            <span>制作</span>
            <b>{project.credits}</b>
          </div>
          <div>
            <span>组织</span>
            <a href="https://github.com/Conduit-Club" target="_blank" rel="noreferrer">
              潮涌核心社 · Conduit Club
              <ArrowUpRight size={13} />
            </a>
          </div>
          <div>
            <span>技术栈</span>
            <div className="stack">
              {project.technology.map((k) => (
                <small key={k}>{k}</small>
              ))}
            </div>
          </div>
          <div>
            <span>许可</span>
            <a href={project.licenseUrl} target="_blank" rel="noreferrer">
              {project.license} · 署名与非商业性使用
              <ArrowUpRight size={13} />
            </a>
          </div>
        </section>
        <div className="about-rights">
          <p>
            原创部分按上述协议授权。分享或改编请署名、附协议链接并注明修改。
            <strong>
              商业使用必须事先联系
              <a href={project.school} target="_blank" rel="noreferrer">
                上海海洋大学
              </a>
              ，并另行取得相关权利人的许可。
            </strong>
          </p>
          <p>
            这是独立制作的校园复原项目，供浏览与交流，不代表校方。校名、标识、外部照片、地图数据及软件依赖各有权利归属。地图数据
            ©{' '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              OpenStreetMap 贡献者
            </a>
            ，遵循 ODbL。
            <a href={project.repo + '/blob/main/docs/SOURCES.md'} target="_blank" rel="noreferrer">
              查看资料与授权说明
            </a>
          </p>
        </div>
        <div className="about-links">
          <a href={project.repo} target="_blank" rel="noreferrer">
            <Github size={16} />
            项目源码
          </a>
          <a href={project.repo + '/issues'} target="_blank" rel="noreferrer">
            <MessageSquare size={16} />
            反馈与补图
          </a>
        </div>
        <section className="notes">
          <h3>Moeary 的一点碎碎念</h3>
          {notes.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>
        <h4 className="further">
          <BookOpen size={16} />
          之前写的两篇文章
        </h4>
        {project.articles.map((p) => (
          <a className="post" key={p.url} href={p.url} target="_blank" rel="noreferrer">
            {p.title}
            <ArrowUpRight size={15} />
          </a>
        ))}
      </article>
    </>
  )
}
