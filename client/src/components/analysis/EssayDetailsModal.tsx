// src/components/analysis/EssayDetailsModal.tsx
import { useState, useEffect } from 'react'
import { Modal } from '../common/Modal'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { DataLoader } from '../common/DataLoader'
import { essaysApi } from '../../api/essays'
import { useApiCall } from '../../hooks/useApiCall'
import { formatDate } from '../../lib/utils'
import { 
  FileText, Calendar, User, Award, MessageSquare, 
  AlertCircle, CheckCircle, XCircle, Download
} from 'lucide-react'

interface EssayDetailsModalProps {
  essayId: number
  isOpen: boolean
  onClose: () => void
  onLoadContent: (content: string) => void
}

export function EssayDetailsModal({ 
  essayId, 
  isOpen, 
  onClose, 
  onLoadContent 
}: EssayDetailsModalProps) {
  const [essay, setEssay] = useState<any>(null)
  const [revisions, setRevisions] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'details' | 'revisions'>('details')

  const { call: loadEssay, isLoading: isEssayLoading } = useApiCall<any>()
  const { call: loadRevisions, isLoading: isRevisionsLoading } = useApiCall<any[]>()

  useEffect(() => {
    if (isOpen && essayId) {
      loadEssayData()
      loadRevisionsData()
    }
  }, [isOpen, essayId])

  const loadEssayData = async () => {
    const result = await loadEssay(
      () => essaysApi.getEssay(essayId),
      { errorMessage: 'Ошибка загрузки эссе' }
    )
    if (result) {
      setEssay(result)
    }
  }

  const loadRevisionsData = async () => {
    const result = await loadRevisions(
      () => essaysApi.getEssayRevisions(essayId),
      { errorMessage: 'Ошибка загрузки проверок' }
    )
    if (result) {
      setRevisions(result)
    }
  }

  const handleLoadContent = () => {
    if (essay?.content_essay || essay?.content) {
      onLoadContent(essay.content_essay || essay.content)
      onClose()
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (!essay && !isEssayLoading) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Детали работы"
      maxWidth="xl"
    >
      <DataLoader isLoading={isEssayLoading}>
        {essay && (
          <div className="space-y-6">
            {/* Заголовок и действия */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {essay.title_essay || essay.title}
                </h3>
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    Студент ID: {essay.id_user}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {formatDate(essay.dispatch_date || essay.submitted_at)}
                  </div>
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 mr-1" />
                    {essay.word_count || 0} слов
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleLoadContent}
                >
                  Загрузить для анализа
                </Button>
                {essay.file_path && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => window.open(essay.file_path, '_blank')}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* Вкладки */}
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`
                    py-2 px-1 border-b-2 font-medium text-sm
                    ${activeTab === 'details'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  Детали
                </button>
                <button
                  onClick={() => setActiveTab('revisions')}
                  className={`
                    py-2 px-1 border-b-2 font-medium text-sm
                    ${activeTab === 'revisions'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  История проверок ({revisions.length})
                </button>
              </nav>
            </div>

            {/* Содержимое вкладок */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                {/* Статус и оценка */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <h4 className="font-medium text-gray-900 mb-3">Статус</h4>
                    <div className="flex items-center">
                      <div className={`
                        px-3 py-1.5 rounded-full text-sm font-medium
                        ${essay.verification_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          essay.verification_status === 'checked_by_ai' ? 'bg-blue-100 text-blue-800' :
                          essay.verification_status === 'checked_by_teacher' ? 'bg-purple-100 text-purple-800' :
                          'bg-green-100 text-green-800'}
                      `}>
                        {essay.verification_status === 'pending' ? 'Ожидает проверки' :
                         essay.verification_status === 'checked_by_ai' ? 'Проверено ИИ' :
                         essay.verification_status === 'checked_by_teacher' ? 'Проверено преподавателем' :
                         'Завершено'}
                      </div>
                    </div>
                  </Card>

                  <Card>
                    <h4 className="font-medium text-gray-900 mb-3">Оценки</h4>
                    <div className="space-y-2">
                      {essay.latest_revision?.point_ai && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Оценка ИИ:</span>
                          <div className="flex items-center">
                            <Award className="h-4 w-4 text-blue-600 mr-1" />
                            <span className="font-medium">{essay.latest_revision.point_ai}</span>
                          </div>
                        </div>
                      )}
                      {essay.latest_revision?.point_teacher && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Оценка преподавателя:</span>
                          <div className="flex items-center">
                            <Award className="h-4 w-4 text-purple-600 mr-1" />
                            <span className="font-medium">{essay.latest_revision.point_teacher}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>

                {/* Содержимое эссе */}
                <Card>
                  <h4 className="font-medium text-gray-900 mb-3">Текст работы</h4>
                  <div className="p-4 bg-gray-50 rounded-lg max-h-64 overflow-y-auto">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                      {essay.content_essay || essay.content}
                    </pre>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === 'revisions' && (
              <DataLoader isLoading={isRevisionsLoading}>
                <div className="space-y-4">
                  {revisions.length > 0 ? (
                    revisions.map((revision, index) => (
                      <Card key={revision.id_revision} className="hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center mb-2">
                              <span className="font-medium text-gray-900">
                                Проверка #{revisions.length - index}
                              </span>
                              <span className="ml-3 text-xs text-gray-500">
                                {formatDate(revision.revision_date)}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              {revision.point_ai && (
                                <div className="flex items-center text-sm">
                                  <Award className="h-4 w-4 text-blue-600 mr-1" />
                                  <span>ИИ: {revision.point_ai}</span>
                                </div>
                              )}
                              {revision.point_teacher && (
                                <div className="flex items-center text-sm">
                                  <Award className="h-4 w-4 text-purple-600 mr-1" />
                                  <span>Преподаватель: {revision.point_teacher}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            revision.status_revision === 'checked_by_ai' ? 'bg-blue-100 text-blue-800' :
                            revision.status_revision === 'checked_by_teacher' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {revision.status_revision === 'checked_by_ai' ? 'ИИ' : 'Преподаватель'}
                          </span>
                        </div>
                        
                        {revision.feedback_text && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-start">
                              <MessageSquare className="h-4 w-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-blue-800">{revision.feedback_text}</p>
                            </div>
                          </div>
                        )}
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Нет данных о проверках</p>
                    </div>
                  )}
                </div>
              </DataLoader>
            )}

            <div className="flex justify-end pt-4 border-t border-gray-200">
              <Button variant="secondary" onClick={onClose}>
                Закрыть
              </Button>
            </div>
          </div>
        )}
      </DataLoader>
    </Modal>
  )
}