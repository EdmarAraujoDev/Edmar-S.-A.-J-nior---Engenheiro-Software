import { createElement, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Braces,
  BriefcaseBusiness,
  ChevronRight,
  Code2,
  ExternalLink,
  GraduationCap,
  Menu,
  Network,
  Sparkles,
  X,
} from 'lucide-react'
import './App.css'

type Branch = {
  id: string
  title: string
  eyebrow: string
  icon: typeof Code2
  x: number
  y: number
  details: string[]
  links?: { label: string; href: string }[]
}

const branches: Branch[] = [
  {
    id: 'software',
    title: 'Software Development',
    eyebrow: '01 / CORE',
    icon: Code2,
    x: 22,
    y: 31,
    details: [
      'JavaScript, TypeScript, Python e Java',
      'Frontend: HTML, CSS e React',
      'Backend: Node.js, APIs REST e JSON',
      'Bancos de dados: MySQL, SQL e CRUD',
      'Git, GitHub, Docker, npm, VS Code e Postman',
      'POO, lógica, testes, debugging e versionamento',
    ],
  },
  {
    id: 'projects',
    title: 'Projects',
    eyebrow: '02 / BUILD',
    icon: Braces,
    x: 78,
    y: 24,
    details: [
      'Strong Performance — experiência visual para oficina mecânica',
      'Onfly — processamento de reservas em CSV e relatórios JSON',
      'Oficina Maralex — presença digital para oficina mecânica',
      'SaaS de agendamento — estrutura preparada para evolução',
    ],
    links: [
      { label: 'Strong Performance', href: 'https://strongperformance.com.br' },
      { label: 'GitHub · Strong Performance', href: 'https://github.com/EdmarAraujoDev/strong-performance-site' },
      { label: 'GitHub · Onfly', href: 'https://github.com/EdmarAraujoDev/Onfly-Teste-T-cnico' },
      { label: 'Oficina Maralex', href: 'https://oficinamaralex.com.br' },
    ],
  },
  {
    id: 'education',
    title: 'Education',
    eyebrow: '03 / LEARN',
    icon: GraduationCap,
    x: 82,
    y: 70,
    details: [
      'Pitágoras — Bacharelado em Engenharia de Software, 2022–2027',
      'Instituto Monitor — Técnico em Transações Imobiliárias',
      'SENAI — Técnico em Eletrotécnica',
      'Coddy Tech — Engenharia de Software',
      'Coddy Tech — Desenvolvimento Full Stack',
      'curso.dev — Git, JavaScript, Node.js, React, Next.js, Docker e CI/CD',
      'Mimo — lógica, JavaScript, HTML, CSS e agentes de IA',
      'Rocketseat — Formação Full Stack',
    ],
  },
  {
    id: 'experience',
    title: 'Experience',
    eyebrow: '04 / APPLY',
    icon: BriefcaseBusiness,
    x: 19,
    y: 72,
    details: [
      'Mercado imobiliário — empreendedorismo, atendimento e contratos',
      'Construção civil — planejamento, execução e acompanhamento de obras',
      'Desenvolvimento — sites, aplicações, automações e soluções digitais',
      'Habilidades — resolução de problemas, comunicação e visão de negócio',
    ],
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    eyebrow: '05 / EVOLVE',
    icon: Sparkles,
    x: 64,
    y: 86,
    details: [
      'Objetivo — pós-graduação em Engenharia de Inteligência Artificial',
      'Machine Learning e Deep Learning',
      'LLMs, RAG e agentes inteligentes',
      'AWS, Google Cloud e Microsoft Azure',
      'Docker, Kubernetes, CI/CD e MLOps',
    ],
  },
]

const roadmap = [
  { year: '2019', title: 'Professional start', type: 'completed', text: 'Empreendedorismo, mercado imobiliário e desenvolvimento de habilidades comerciais.' },
  { year: '2022', title: 'Software engineering', type: 'completed', text: 'Início da graduação na Faculdade Pitágoras.' },
  { year: '2024–26', title: 'Building in practice', type: 'completed', text: 'Sites, sistemas, Python, JavaScript, bancos de dados e automações.' },
  { year: '2027', title: 'Graduation & consolidation', type: 'progress', text: 'Conclusão prevista da graduação e consolidação profissional.' },
  { year: '2027–28', title: 'AI specialization', type: 'planned', text: 'Pós-graduação em IA, RAG, agentes inteligentes e cloud.' },
  { year: '2028–29', title: 'Technical leadership', type: 'planned', text: 'Arquitetura, escalabilidade e evolução para responsabilidade técnica.' },
]

function NetworkMap({ active, onSelect }: { active: Branch | null; onSelect: (branch: Branch) => void }) {
  return (
    <div
      className="network"
      aria-label="Mapa interativo da jornada profissional"
      onPointerMove={(event) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const rect = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        event.currentTarget.style.setProperty('--tilt-x', `${x * -4}deg`)
        event.currentTarget.style.setProperty('--tilt-y', `${y * 4}deg`)
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty('--tilt-x', '0deg')
        event.currentTarget.style.setProperty('--tilt-y', '0deg')
      }}
    >
      <svg className="network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {branches.map((branch) => (
          <motion.path
            key={branch.id}
            d={`M50 50 C ${50 + (branch.x - 50) * 0.35} ${50 + (branch.y - 50) * 0.12}, ${branch.x - (branch.x - 50) * 0.25} ${branch.y - (branch.y - 50) * 0.45}, ${branch.x} ${branch.y}`}
            className={active?.id === branch.id ? 'path active' : 'path'}
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.25, delay: 0.15 }}
          />
        ))}
      </svg>

      <div className="core-node">
        <div className="core-orbit orbit-one" />
        <div className="core-orbit orbit-two" />
        <div className="core-label">
          <span>EDMAR SOUZA</span>
          <small>SOFTWARE ENGINEERING</small>
        </div>
      </div>

      {branches.map((branch) => {
        const Icon = branch.icon
        return (
          <motion.button
            key={branch.id}
            type="button"
            className={`branch-node ${active?.id === branch.id ? 'active' : ''}`}
            style={{ left: `${branch.x}%`, top: `${branch.y}%` }}
            onClick={() => onSelect(branch)}
            whileHover={{ scale: 1.04 }}
            aria-label={`Abrir ${branch.title}`}
          >
            <span className="node-icon"><Icon size={17} /></span>
            <span className="node-copy">
              <small>{branch.eyebrow}</small>
              <strong>{branch.title}</strong>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

function App() {
  const [active, setActive] = useState<Branch | null>(null)
  const [selectedMilestone, setSelectedMilestone] = useState<(typeof roadmap)[number] | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [lang, setLang] = useState<'PT' | 'EN'>('PT')

  useEffect(() => {
    document.title = 'Edmar Souza | Engineering Journey'
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <main>
      <header className="topbar">
        <button className="brand" type="button" onClick={() => scrollTo('home')} aria-label="Ir para o início">
          <span className="brand-mark"><Network size={17} /></span>
          <span>EDMAR<span>.DEV</span></span>
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Navegação principal">
          {['Home', 'Journey', 'Projects', 'Technologies', 'Education', 'About'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                if (item === 'Journey') {
                  scrollTo('roadmap')
                } else if (item === 'Home') {
                  scrollTo('home')
                } else {
                  const branchId = item === 'Projects' ? 'projects' : item === 'Technologies' ? 'software' : item === 'Education' ? 'education' : 'experience'
                  setActive(branches.find((branch) => branch.id === branchId) ?? null)
                  scrollTo('home')
                }
              }}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <button className="language" type="button" onClick={() => setLang(lang === 'PT' ? 'EN' : 'PT')} aria-label="Alternar idioma">
            {lang}
            <ChevronRight size={13} />
          </button>
          <button className="menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section id="home" className="hero-section">
        <div className="hero-grid">
          <div className="network-column">
            <NetworkMap active={active} onSelect={setActive} />
          </div>
          <AnimatePresence mode="wait">
            {active && (
              <motion.aside
                key={active.id}
                className="detail-panel"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
              >
                <button className="panel-close" type="button" onClick={() => setActive(null)} aria-label="Fechar painel">
                  <X size={16} />
                </button>
                <span className="panel-kicker">{active.eyebrow}</span>
                <div className="panel-icon">{createElement(active.icon, { size: 25 })}</div>
                <h2>{active.title}</h2>
                <div className="panel-rule" />
                <ul>
                  {active.details.map((detail) => (
                    <li key={detail}><span />{detail}</li>
                  ))}
                </ul>
                {active.links && (
                  <div className="panel-links">
                    {active.links.map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                        {link.label} <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                )}
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section id="roadmap" className="roadmap-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">EVOLUTION TIMELINE</span>
            <h2>Engineering Roadmap</h2>
          </div>
          <div className="status-legend">
            <span><i className="done" />Concluído</span>
            <span><i className="progress" />Em andamento</span>
            <span><i className="planned" />Planejado</span>
          </div>
        </div>
        <div className="timeline">
          {roadmap.map((item, index) => (
            <motion.article
              key={item.year}
              className={`milestone ${item.type}`}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedMilestone(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') setSelectedMilestone(item)
              }}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <span className="timeline-dot" />
              <small>{item.year}</small>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.article>
          ))}
        </div>
        <AnimatePresence>
          {selectedMilestone && (
            <motion.div
              className="roadmap-detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
            >
              <span>{selectedMilestone.year}</span>
              <div>
                <small>{selectedMilestone.type === 'planned' ? 'Objetivo futuro' : selectedMilestone.type === 'progress' ? 'Em andamento' : 'Concluído'}</small>
                <h3>{selectedMilestone.title}</h3>
                <p>{selectedMilestone.text}</p>
              </div>
              <button type="button" onClick={() => setSelectedMilestone(null)} aria-label="Fechar detalhes da trilha"><X size={15} /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  )
}

export default App
