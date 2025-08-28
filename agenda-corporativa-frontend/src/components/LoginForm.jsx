import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { User, Shield } from 'lucide-react'
import neweLogo from '../assets/newe-logo.png'

export default function LoginForm() {
  const [userType, setUserType] = useState('funcionario')
  const [formData, setFormData] = useState({
    nomeCompleto: '',
    email: '',
    senha: ''
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const loginData = {
        userType: userType
      }
      
      if (userType === 'funcionario') {
        loginData.nomeCompleto = formData.nomeCompleto
        loginData.email = formData.email
      } else {
        loginData.email = formData.email
        loginData.senha = formData.senha
      }
      
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData)
      })
      
      const data = await response.json()
      
      if (response.ok) {
        console.log('Login realizado com sucesso:', data)
        // Armazenar dados do usuário no localStorage
        localStorage.setItem("usuario", JSON.stringify(data.usuario))
        
        // Redirecionar baseado no tipo de usuário
        if (data.usuario.tipo_usuario === 'administracao') {
          window.location.href = '/admin'
        } else {
          window.location.href = '/funcionario'
        }
      } else {
        console.error('Erro no login:', data.error)
        alert(`Erro no login: ${data.error}`)
      }
    } catch (error) {
      console.error('Erro na requisição:', error)
      alert('Erro de conexão com o servidor')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex items-center justify-center">
            <img src={neweLogo} alt="Newe Logística Integrada" className="h-16" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Sistema de Agendas
          </CardTitle>
          <CardDescription>
            Faça login para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Seleção de tipo de acesso */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700">
                Acesso ao Sistema
              </Label>
              <p className="text-xs text-gray-500">
                Escolha o tipo de acesso apropriado
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={userType === 'funcionario' ? 'default' : 'outline'}
                  className={`flex items-center gap-2 ${
                    userType === 'funcionario' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'hover:bg-green-50 hover:border-green-300'
                  }`}
                  onClick={() => setUserType('funcionario')}
                >
                  <User className="w-4 h-4" />
                  Funcionário
                </Button>
                <Button
                  type="button"
                  variant={userType === 'administracao' ? 'default' : 'outline'}
                  className={`flex items-center gap-2 ${
                    userType === 'administracao' 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'hover:bg-blue-50 hover:border-blue-300'
                  }`}
                  onClick={() => setUserType('administracao')}
                >
                  <Shield className="w-4 h-4" />
                  Administração
                </Button>
              </div>
            </div>

            {/* Campos de login */}
            <div className="space-y-4">
              {userType === 'funcionario' ? (
                <>
                  <div>
                    <Label htmlFor="nomeCompleto">Nome Completo</Label>
                    <Input
                      id="nomeCompleto"
                      name="nomeCompleto"
                      type="text"
                      placeholder="Digite seu nome completo"
                      value={formData.nomeCompleto}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Digite seu e-mail"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <Label htmlFor="email">E-mail</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Digite seu e-mail"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="senha">Senha</Label>
                    <Input
                      id="senha"
                      name="senha"
                      type="password"
                      placeholder="Digite sua senha"
                      value={formData.senha}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </>
              )}
            </div>

            {/* Botão de Submit */}
            <Button
              type="submit"
              className={`w-full ${
                userType === 'funcionario' 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              Entrar como {userType === 'funcionario' ? 'Funcionário' : 'Administração'}
            </Button>
          </form>

          {/* Dados de teste */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center mb-2">
              Dados de teste:
            </p>
            <p className="text-xs text-gray-600 text-center">
              Admin: admin@newe.com.br / admin123
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

