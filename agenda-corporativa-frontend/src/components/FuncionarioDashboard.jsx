
import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Calendar, FileText, LogOut, CheckCircle, XCircle, Clock } from 'lucide-react'
import neweLogo from '../assets/newe-logo.png'

export default function FuncionarioDashboard() {
  const [usuario, setUsuario] = useState(null)
  const [eventos, setEventos] = useState([])
  const [relatorios, setRelatorios] = useState([])
  const [activeTab, setActiveTab] = useState('eventos')
  
  // Estados para relatório
  const [showRelatorioForm, setShowRelatorioForm] = useState(false)
  const [eventoSelecionado, setEventoSelecionado] = useState(null)
  const [relatorioForm, setRelatorioForm] = useState({
    objetivo_participacao: "",
    principais_informacoes: "",
    aplicacoes_newe: "",
    materiais_referencias: "",
    avaliacao_nota: "",
    avaliacao_comentarios: ""
  })

  const carregarDados = useCallback(async () => {
    try {
      const usuarioData = localStorage.getItem('usuario')
      const user = JSON.parse(usuarioData)
      
      // Carregar eventos do funcionário
      const eventosRes = await fetch(`/api/funcionario/${user.id}/eventos`)
      if (eventosRes.ok) {
        const eventosData = await eventosRes.json()
        setEventos(eventosData.eventos || [])
      }

      // Carregar relatórios do funcionário
      const relatoriosRes = await fetch(`/api/funcionario/${user.id}/relatorios`)
      if (relatoriosRes.ok) {
        const relatoriosData = await relatoriosRes.json()
        setRelatorios(relatoriosData.relatorios || [])
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    }
  }, [])

  useEffect(() => {
    // Verificar se usuário está logado
    const usuarioData = localStorage.getItem('usuario')
    if (!usuarioData) {
      window.location.href = '/'
      return
    }
    
    const user = JSON.parse(usuarioData)
    if (user.tipo_usuario !== 'funcionario') {
      window.location.href = '/'
      return
    }
    
    setUsuario(user)
    carregarDados()
  }, [carregarDados])

  // Atualizar dados automaticamente a cada 3 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      carregarDados()
    }, 3000)

    return () => clearInterval(interval)
  }, [carregarDados])

  const handleLogout = () => {
    localStorage.removeItem('usuario')
    window.location.href = '/'
  }

  const handleConfirmarPresenca = async (eventoId, status) => {
    try {
      const usuarioData = localStorage.getItem('usuario')
      const user = JSON.parse(usuarioData)
      
      // Primeiro, encontrar a participação do usuário neste evento
      const evento = eventos.find(e => e.id === eventoId)
      if (!evento || !evento.participacao) {
        alert('Participação não encontrada para este evento')
        return
      }
      
      const participacaoId = evento.participacao.id
      
      const response = await fetch(`/api/participacoes/${participacaoId}/resposta`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: status
        })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert(data.message)
        // Atualiza o estado local do evento para refletir a mudança imediatamente
        setEventos(prevEventos => prevEventos.map(e => 
          e.id === eventoId ? { ...e, participacao: { ...e.participacao, status: status } } : e
        ))
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao confirmar presença:', error)
      alert('Erro de conexão com o servidor')
    }
  }

  const handleMarcarConcluido = (evento) => {
    setEventoSelecionado(evento)
    setRelatorioForm({
      objetivo_participacao: "",
      principais_informacoes: "",
      aplicacoes_newe: "",
      materiais_referencias: "",
      avaliacao_nota: "",
      avaliacao_comentarios: ""
    })
    setShowRelatorioForm(true)
  }

  const handleRelatorioSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const usuarioData = localStorage.getItem('usuario')
      const user = JSON.parse(usuarioData)
      
      const relatorioData = {
        evento_id: eventoSelecionado.id,
        colaborador_id: user.id,
        nome_evento: eventoSelecionado.nome,
        data_evento: eventoSelecionado.data_evento,
        ...relatorioForm
      }
      
      const response = await fetch('/api/relatorios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(relatorioData)
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert(data.message)
        setShowRelatorioForm(false)
        setEventoSelecionado(null)
        carregarDados()
      } else {
        alert(`Erro: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro ao enviar relatório:', error)
      alert('Erro de conexão com o servidor')
    }
  }

  const formatarData = (dataString) => {
    try {
      const data = new Date(dataString)
      return data.toLocaleString('pt-BR')
    } catch {
      return dataString
    }
  }

  const getStatusEvento = (evento) => {
    if (evento.participacao) {
      return evento.participacao.status
    }
    return 'pendente'
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmado':
        return <Badge className="bg-green-100 text-green-800">Confirmado</Badge>
      case 'ausencia':
        return <Badge className="bg-red-100 text-red-800">Ausência</Badge>
      case 'concluido':
        return <Badge className="bg-blue-100 text-blue-800">Concluído</Badge>
      default:
        return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
    }
  }

  if (!usuario) {
    return <div>Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <img src={neweLogo} alt="Newe Logística Integrada" className="h-10" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Portal do Funcionário</h1>
                <p className="text-sm text-gray-500">Bem-vindo, {usuario.nome_completo}</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="eventos" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Eventos
            </TabsTrigger>
            <TabsTrigger value="relatorios" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Relatórios
            </TabsTrigger>
          </TabsList>

          {/* Aba Eventos */}
          <TabsContent value="eventos" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Meus Eventos</h2>
            
            <div className="grid gap-4">
              {eventos.map((evento) => {
                const status = getStatusEvento(evento)
                const dataEvento = new Date(evento.data_evento)
                const agora = new Date()
                const eventoPassou = dataEvento < agora
                
                return (
                  <Card key={evento.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{evento.nome}</h3>
                          <p className="text-gray-600">{evento.departamento}</p>
                          <p className="text-sm text-gray-500">
                            {formatarData(evento.data_evento)}
                          </p>
                          {evento.link && (
                            <a 
                              href={evento.link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline text-sm"
                            >
                              Link do evento
                            </a>
                          )}
                          <div className="mt-2">
                            {getStatusBadge(status)}
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          {status === 'pendente' && !eventoPassou && (
                            <>
                              <Button 
                                size="sm" 
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => handleConfirmarPresenca(evento.id, 'confirmado')}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Confirmar
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-red-300 text-red-600 hover:bg-red-50"
                                onClick={() => handleConfirmarPresenca(evento.id, 'ausencia')}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Ausência
                              </Button>
                            </>
                          )}
                          
                          {status === 'confirmado' && (
                            <Button 
                              size="sm" 
                              className="bg-blue-600 hover:bg-blue-700"
                              onClick={() => handleMarcarConcluido(evento)}
                            >
                              <FileText className="w-4 h-4 mr-1" />
                              Relatório
                            </Button>
                          )}
                          
                          {status === 'pendente' && eventoPassou && (
                            <Badge className="bg-gray-100 text-gray-600">
                              <Clock className="w-3 h-3 mr-1" />
                              Expirado
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          {/* Aba Relatórios */}
          <TabsContent value="relatorios" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Meus Relatórios</h2>
            
            <div className="grid gap-4">
              {relatorios.map((relatorio) => (
                <Card key={relatorio.id}>
                  <CardContent className="p-4">
                    <div>
                      <h3 className="font-semibold text-lg">{relatorio.nome_evento}</h3>
                      <p className="text-sm text-gray-500">
                        Data do evento: {formatarData(relatorio.data_evento)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Enviado em: {formatarData(relatorio.created_at)}
                      </p>
                      
                      <div className="mt-4 space-y-3">
                        {relatorio.pontos_positivos && (
                          <div>
                            <h4 className="font-medium text-green-700">Pontos Positivos:</h4>
                            <p className="text-sm text-gray-700">{relatorio.pontos_positivos}</p>
                          </div>
                        )}
                        
                        {relatorio.pontos_melhoria && (
                          <div>
                            <h4 className="font-medium text-orange-700">Pontos de Melhoria:</h4>
                            <p className="text-sm text-gray-700">{relatorio.pontos_melhoria}</p>
                          </div>
                        )}
                        
                        {relatorio.sugestoes_adicionais && (
                          <div>
                            <h4 className="font-medium text-blue-700">Sugestões Adicionais:</h4>
                            <p className="text-sm text-gray-700">{relatorio.sugestoes_adicionais}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Modal de Relatório */}
        {showRelatorioForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle>Relatório de Conclusão</CardTitle>
                <CardDescription>
                  Evento: {eventoSelecionado?.nome}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRelatorioSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="objetivo_participacao">1. Objetivo da Participação</Label>
                    <Textarea
                      id="objetivo_participacao"
                      value={relatorioForm.objetivo_participacao}
                      onChange={(e) => setRelatorioForm(prev => ({ ...prev, objetivo_participacao: e.target.value }))}
                      placeholder="Descreva por que participou do evento e qual era a expectativa..."
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="principais_informacoes">2. Principais Informações Recebidas</Label>
                    <Textarea
                      id="principais_informacoes"
                      value={relatorioForm.principais_informacoes}
                      onChange={(e) => setRelatorioForm(prev => ({ ...prev, principais_informacoes: e.target.value }))}
                      placeholder="Liste os temas abordados, dados relevantes, tendências, insights ou aprendizados obtidos..."
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="aplicacoes_newe">3. Aplicações na Newe</Label>
                    <Textarea
                      id="aplicacoes_newe"
                      value={relatorioForm.aplicacoes_newe}
                      onChange={(e) => setRelatorioForm(prev => ({ ...prev, aplicacoes_newe: e.target.value }))}
                      placeholder="Como essas informações podem ser aplicadas na sua área de serviço ou na empresa? Sugerir iniciativas, testes ou ações práticas a partir do que foi aprendido..."
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="materiais_referencias">4. Materiais Recebidos ou Referências</Label>
                    <Textarea
                      id="materiais_referencias"
                      value={relatorioForm.materiais_referencias}
                      onChange={(e) => setRelatorioForm(prev => ({ ...prev, materiais_referencias: e.target.value }))}
                      placeholder="Links, PDFs, apresentações, nomes de palestrantes ou empresas citadas..."
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="avaliacao_nota">5. Avaliação Geral do Evento</Label>
                    <Input
                      id="avaliacao_nota"
                      type="number"
                      value={relatorioForm.avaliacao_nota}
                      onChange={(e) => setRelatorioForm(prev => ({ ...prev, avaliacao_nota: parseInt(e.target.value) }))}
                      placeholder="Nota (0 a 10)"
                      min="0"
                      max="10"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="avaliacao_comentarios">Comentários da Avaliação</Label>
                    <Textarea
                      id="avaliacao_comentarios"
                      value={relatorioForm.avaliacao_comentarios}
                      onChange={(e) => setRelatorioForm(prev => ({ ...prev, avaliacao_comentarios: e.target.value }))}
                      placeholder="Comentários adicionais sobre a avaliação..."
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Button type="submit">
                      Enviar Relatório
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setShowRelatorioForm(false)
                        setEventoSelecionado(null)
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}



