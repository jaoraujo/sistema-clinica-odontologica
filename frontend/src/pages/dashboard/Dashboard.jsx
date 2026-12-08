import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/layout/Icon'
import { useAuth } from '../../contexts/AuthSession'
import { listarPacientes } from '../../services/pacientesService'
import { listarConsultas } from '../../services/consultaService'
import './dashboard.css'

const quickLinks = [
  {
    to: '/pacientes',
    title: 'Pacientes',
    icon: 'patients',
    desc: 'Cadastros e informações',
  },
  {
    to: '/consultas',
    title: 'Consultas',
    icon: 'calendar',
    desc: 'Agenda e atendimentos',
  },
  {
    to: '/usuarios',
    title: 'Usuários',
    icon: 'users',
    desc: 'Equipe da clínica',
  },
]

function formatarHorario(data) {
  return new Date(data).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function ehHoje(data) {
  const dataConsulta = new Date(data)
  const hoje = new Date()

  return (
    dataConsulta.getDate() === hoje.getDate() &&
    dataConsulta.getMonth() === hoje.getMonth() &&
    dataConsulta.getFullYear() === hoje.getFullYear()
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [totalPacientes, setTotalPacientes] = useState(0)
  const [consultas, setConsultas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    let ativo = true

    async function carregarDados() {
      setCarregando(true)
      setErro(false)

      try {
        const [respostaPacientes, respostaConsultas] = await Promise.all([
          listarPacientes({ pagina: 1, porPagina: 1 }),
          listarConsultas(),
        ])

        if (!ativo) return

        setTotalPacientes(respostaPacientes.paginacao?.totalItens || 0)
        setConsultas(Array.isArray(respostaConsultas) ? respostaConsultas : [])
      } catch {
        if (!ativo) return
        setErro(true)
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarDados()

    return () => {
      ativo = false
    }
  }, [])

  const consultasAtivas = consultas.filter(
    consulta => consulta.status !== 'cancelada'
  )

  const consultasAgendadas = consultas.filter(
    consulta => consulta.status === 'agendada'
  )

  const consultasPendentes = consultasAgendadas.filter(
    consulta => new Date(consulta.dataHora) >= new Date()
  )

  const atendimentosHoje = consultasAtivas.filter(
    consulta => ehHoje(consulta.dataHora)
  )

  const proximosAtendimentos = consultasAgendadas
    .filter(consulta => new Date(consulta.dataHora) >= new Date())
    .sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora))
    .slice(0, 3)

  const stats = [
    {
      label: 'Pacientes cadastrados',
      value: totalPacientes,
      icon: 'patients',
      note: 'Total de pacientes',
    },
    {
      label: 'Consultas agendadas',
      value: consultasAgendadas.length,
      icon: 'calendar',
      note: 'Consultas na agenda',
    },
    {
      label: 'Atendimentos hoje',
      value: atendimentosHoje.length,
      icon: 'dashboard',
      note: 'Agendamentos de hoje',
    },
    {
      label: 'Consultas pendentes',
      value: consultasPendentes.length,
      icon: 'calendar',
      note: 'Aguardando atendimento',
    },
  ]

  return (
    <section className="dash-page" aria-labelledby="page-title">
      <div className="dash-heading">
        <div>
          <p className="lume-eyebrow">Visão geral · clínica</p>
          <h1 id="page-title">Dashboard</h1>
          <p>
            Olá, {user?.nome?.split(' ')[0] || 'equipe'}!
            Veja o resumo da sua clínica.
          </p>
        </div>

        <Link to="/consultas" className="dash-action">
          Ver consultas <span>→</span>
        </Link>
      </div>

      <div className="dash-banner">
        <div>
          <span className="dash-banner-tag">PAINEL DA CLÍNICA</span>
          <h2>Um dia mais organizado começa aqui.</h2>
          <p>
            Acompanhe pacientes, agendamentos e atividades em um só lugar.
          </p>
        </div>

        <span className="dash-banner-shape" aria-hidden="true">
          ✳
        </span>
      </div>

      <div className="dash-section-heading">
        <h2>Resumo da clínica</h2>
        <span>{carregando ? 'Carregando dados...' : 'Dados atualizados'}</span>
      </div>

      <div className="dash-stats">
        {stats.map(stat => (
          <article className="dash-stat" key={stat.label}>
            <span className="dash-stat-icon">
              <Icon name={stat.icon} />
            </span>

            <strong>
              {erro ? '—' : carregando ? '...' : String(stat.value).padStart(2, '0')}
            </strong>
            <span className="dash-stat-label">{stat.label}</span>
            <small>{stat.note}</small>
          </article>
        ))}
      </div>

      <div className="dash-lower">
        <section className="dash-appointments">
          <div className="dash-panel-heading">
            <div>
              <h2>Próximos atendimentos</h2>
              <p>Consultas agendadas na clínica</p>
            </div>

            <Link to="/consultas">Ver agenda →</Link>
          </div>

          <div className="dash-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Horário</th>
                  <th>Paciente</th>
                  <th>Procedimento</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {carregando ? (
                  <tr>
                    <td colSpan={4}>Carregando atendimentos...</td>
                  </tr>
                ) : erro ? (
                  <tr>
                    <td colSpan={4}>Não foi possível carregar os atendimentos.</td>
                  </tr>
                ) : proximosAtendimentos.length === 0 ? (
                  <tr>
                    <td colSpan={4}>Nenhum atendimento próximo.</td>
                  </tr>
                ) : (
                  proximosAtendimentos.map(item => (
                    <tr key={item._id}>
                      <td className="dash-time">
                        {formatarHorario(item.dataHora)}
                      </td>
                      <td>{item.pacienteNome}</td>
                      <td>{item.observacao || 'Consulta odontológica'}</td>
                      <td>
                        <span className="dash-status is-confirmed">
                          Agendada
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dash-links">
          <h2>Acesso rápido</h2>
          <p>Continue de onde precisa.</p>

          {quickLinks.map(item => (
            <Link
              to={item.to}
              className="dash-quick"
              key={item.to}
            >
              <span className="dash-quick-icon">
                <Icon name={item.icon} />
              </span>

              <span>
                <strong>{item.title}</strong>
                <small>{item.desc}</small>
              </span>

              <span className="dash-quick-arrow">→</span>
            </Link>
          ))}
        </section>
      </div>

      <p className="dash-disclaimer">
        Os indicadores e atendimentos são carregados diretamente dos dados da clínica.
      </p>
    </section>
  )
}
