import React, { useEffect, useState, useMemo } from 'react'
import { CCard, CCardBody, CCardHeader, CCol, CRow, CBadge } from '@coreui/react'
import api from '../../api'
import "./style.css"
const Subscription = () => {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [globalFilter, setGlobalFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [sortConfig, setSortConfig] = useState({ key: 'firstName', direction: 'asc' })
  
  const pageSize = 10

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await api.get('/members')
        setMembers(res.data)
      } catch (err) {
        console.error('Error fetching members:', err)
        setError('Échec du chargement des membres. Veuillez réessayer plus tard.')
      } finally {
        setLoading(false)
      }
    }
    fetchMembers()
  }, [])

  // Subscription types
  const subscriptionTypes = {
    'Premium': { color: 'success', price: 300 },
    'Standard': { color: 'primary', price: 200 },
    'Basic': { color: 'info', price: 150 },
    'Student': { color: 'warning', price: 120 },
    'Corporate': { color: 'secondary', price: 250 }
  }

  // Payment status colors
  const paymentStatusColors = {
    'paid': 'success',
    'pending': 'warning',
    'overdue': 'danger',
    'cancelled': 'secondary'
  }

  // Membership status colors
  const membershipStatusColors = {
    'active': 'success',
    'inactive': 'secondary',
    'frozen': 'warning',
    'cancelled': 'danger'
  }

  // Status color for avatar indicator
  const getStatusColor = (status) => {
    const colors = {
      'active': 'bg-success',
      'inactive': 'bg-secondary',
      'frozen': 'bg-warning',
      'cancelled': 'bg-danger'
    }
    return colors[status] || 'bg-secondary'
  }

  // Gender icons
  const GenderIcon = ({ gender }) => {
    return gender === 'male' ? '♂' : '♀'
  }

  // Payment method icons
  const PaymentMethodIcon = ({ method }) => {
    const icons = {
      'cash': '💵',
      'carte': '💳',
      'virement': '🏦',
      'paypal': '🔵'
    }
    return <span>{icons[method] || '💰'}</span>
  }

  // Attendance rate color
  const getAttendanceColor = (rate) => {
    if (rate >= 80) return 'success'
    if (rate >= 60) return 'warning'
    return 'danger'
  }

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR')
  }

  // Calculate days remaining
  const getDaysRemaining = (endDate) => {
    const end = new Date(endDate)
    const today = new Date()
    const diffTime = end - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  // Calculate age from birth date
  const calculateAge = (birthDate) => {
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    
    return age
  }

  // Sorting function
  const sortedMembers = useMemo(() => {
    const sortableItems = [...members]
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        let aValue = a[sortConfig.key]
        let bValue = b[sortConfig.key]
        
        if (aValue == null) aValue = ''
        if (bValue == null) bValue = ''
        
        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase()
          bValue = bValue.toLowerCase()
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1
        }
        return 0
      })
    }
    return sortableItems
  }, [members, sortConfig])

  // Filtering
  const filteredMembers = useMemo(() => {
    if (!globalFilter) return sortedMembers
    
    return sortedMembers.filter(
      (member) =>
        member.firstName?.toLowerCase().includes(globalFilter.toLowerCase()) ||
        member.lastName?.toLowerCase().includes(globalFilter.toLowerCase()) ||
        member.cin?.includes(globalFilter) ||
        member.phone?.includes(globalFilter) ||
        member.email?.toLowerCase().includes(globalFilter.toLowerCase()) ||
        member.city?.toLowerCase().includes(globalFilter.toLowerCase()) ||
        member.subscriptionType?.toLowerCase().includes(globalFilter.toLowerCase())
    )
  }, [sortedMembers, globalFilter])

  // Pagination
  const pageCount = Math.ceil(filteredMembers.length / pageSize)
  const paginatedMembers = useMemo(() => {
    return filteredMembers.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    )
  }, [filteredMembers, currentPage, pageSize])

  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const handlePrevious = () => setCurrentPage((prev) => Math.max(prev - 1, 1))
  const handleNext = () => setCurrentPage((prev) => Math.min(prev + 1, pageCount))

  if (loading) {
    return (
      <CRow>
        <CCol xs={12}>
          <CCard className="mb-4">
            <CCardBody className="text-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Chargement des membres...</p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    )
  }

  if (error) {
    return (
      <CRow>
        <CCol xs={12}>
          <CCard className="mb-4">
            <CCardBody className="text-center py-5">
              <div className="text-danger mb-3">
                <i className="cil-warning" style={{ fontSize: '3rem' }}></i>
              </div>
              <h5 className="text-danger">Erreur de chargement</h5>
              <p className="text-muted">{error}</p>
              <button 
                className="btn btn-primary mt-2"
                onClick={() => window.location.reload()}
              >
                Réessayer
              </button>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    )
  }

  return (
    <CRow>

      <CCol xs={12}>
        <CCard className="mb-4 ">
          <CCardHeader className="d-flex justify-content-between align-items-center">
            <div>
              <strong>Gestion des Membres ({filteredMembers.length})</strong>
            </div>
            <div className="d-flex gap-2">
              <input
                placeholder="Rechercher par nom, CIN, téléphone, ville..."
                value={globalFilter}
                onChange={(e) => {
                  setGlobalFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="form-control"
                style={{width: '300px'}}
              />
              <button className="btn btn-primary">
                <i className="cil-plus"></i> Nouveau Membre
              </button>
            </div>
          </CCardHeader>
          <CCardBody>
            {members.length === 0 ? (
              <div className="text-center py-5">
                <div className="text-muted mb-3">
                  <i className="cil-user-follow" style={{ fontSize: '3rem' }}></i>
                </div>
                <h5 className="text-muted">Aucun membre trouvé</h5>
                <p className="text-muted">Aucun membre n'est actuellement enregistré dans le système.</p>
                <button className="btn btn-primary mt-2">
                  <i className="cil-plus"></i> Ajouter le premier membre
                </button>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="text-center py-4">
                <p>Aucun membre trouvé{globalFilter && ` correspondant à "${globalFilter}"`}</p>
                {globalFilter && (
                  <button 
                    className="btn btn-outline-primary"
                    onClick={() => setGlobalFilter('')}
                  >
                    Effacer la recherche
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table table-striped table-hover border">
                    <thead>
                      <tr>
                        <th className="bg-body-tertiary">Membre</th>
                        <th className="bg-body-tertiary">CIN</th>
                        <th className="bg-body-tertiary">Contact</th>
                        <th className="bg-body-tertiary">Ville</th>
                        <th className="bg-body-tertiary">Abonnement</th>
                        <th className="bg-body-tertiary">Paiement</th>
                        <th className="bg-body-tertiary">Statut</th>
                        <th className="bg-body-tertiary">Dernière visite</th>
                        <th className="bg-body-tertiary">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedMembers.map((member, index) => {
                        const daysRemaining = getDaysRemaining(member.subscriptionEnd)
                        const attendanceColor = getAttendanceColor(member.attendanceRate)
                        
                        return (
                          <tr key={member.id}>
                            
                            <td>
                              <div className="d-flex align-items-center">
                                <div className="avatar avatar-md position-relative">
                                  <img
                                    src={member.avatar ? `/src/assets/images/avatars/${member.avatar}` : '/src/assets/images/default.png'}
                                    className="avatar-img"
                                    alt={member.firstName}
                                    onError={(e) => {
                                      e.target.src = '/src/assets/images/default.png'
                                    }}
                                  />
                                  <span className={`avatar-status ${getStatusColor(member.status)}`}></span>
                                </div>
                                <div className="ms-3">
                                  <div className="fw-semibold">
                                    {member.firstName} {member.lastName}
                                    <GenderIcon gender={member.gender} className="ms-2" />
                                  </div>
                                  <small className="text-muted">
                                    Né(e) le {formatDate(member.birthDate)}
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <code>{member.cin}</code>
                            </td>
                            <td>
                              <div>{member.phone}</div>
                              <small className="text-muted">{member.email}</small>
                              <div className="small text-info">WhatsApp: {member.whatsapp}</div>
                            </td>
                            <td>
                              <CBadge color="info">{member.city}</CBadge>
                              <div className="small text-muted mt-1">{member.address}</div>
                            </td>
                            <td>
                              <div>
                                <CBadge color={subscriptionTypes[member.subscriptionType]?.color || 'secondary'}>
                                  {member.subscriptionType}
                                </CBadge>
                              </div>
                              <small>{member.subscriptionPrice} DH/mois</small>
                              <div>
                                <small className={daysRemaining < 30 ? 'text-danger' : 'text-muted'}>
                                  {daysRemaining > 0 ? `${daysRemaining}j restants` : 'Expiré'}
                                </small>
                              </div>
                              {member.personalTrainer && member.personalTrainer !== 'Aucun' && (
                                <div className="small text-info">Coach: {member.personalTrainer}</div>
                              )}
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                <PaymentMethodIcon method={member.paymentMethod} />
                                <CBadge color={paymentStatusColors[member.paymentStatus]} className="ms-2">
                                  {member.paymentStatus}
                                </CBadge>
                              </div>
                              <div className="small text-muted mt-1">
                                Du {formatDate(member.subscriptionStart)}
                              </div>
                            </td>
                            <td>
                              <CBadge color={membershipStatusColors[member.membershipStatus]}>
                                {member.membershipStatus}
                              </CBadge>
                              <div className="mt-1">
                                <small>Présence: </small>
                                <CBadge color={attendanceColor}>
                                  {member.attendanceRate}%
                                </CBadge>
                              </div>
                              <div className="small text-muted">
                                {member.totalVisits} visites
                              </div>
                            </td>
                            <td>
                              <div className="fw-semibold">{formatDate(member.lastVisit)}</div>
                              <div className="small text-muted">
                                Contact: {member.emergencyContact}
                              </div>
                            </td>
                            <td>
                              <div className="btn-group">
                                <button className="btn btn-sm btn-outline-primary" title="Voir profil">
                                  <i className="cil-user"></i>
                                </button>
                                <button className="btn btn-sm btn-outline-warning" title="Modifier">
                                  <i className="cil-pencil"></i>
                                </button>
                                <button className="btn btn-sm btn-outline-info" title="Historique">
                                  <i className="cil-chart"></i>
                                </button>
                                <button className="btn btn-sm btn-outline-success" title="Paiement">
                                  <i className="cil-credit-card"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <div>
                    <span className="text-muted">
                      Affichage {((currentPage - 1) * pageSize) + 1} à {Math.min(currentPage * pageSize, filteredMembers.length)} sur {filteredMembers.length} membres
                    </span>
                  </div>
                  <div className="btn-group">
                    <button 
                      className="btn btn-outline-secondary" 
                      onClick={handlePrevious} 
                      disabled={currentPage === 1}
                    >
                      Précédent
                    </button>
                    <button className="btn btn-outline-secondary disabled">
                      Page {currentPage} sur {pageCount}
                    </button>
                    <button 
                      className="btn btn-outline-secondary" 
                      onClick={handleNext} 
                      disabled={currentPage === pageCount || pageCount === 0}
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              </>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default Subscription