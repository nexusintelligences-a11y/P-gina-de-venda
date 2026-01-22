import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { 
  Mail, 
  Users, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye, 
  MousePointer,
  Calendar,
  Target,
  Zap
} from "lucide-react";

interface EmailMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalEmailsSent: number;
  totalEmailsOpened: number;
  totalEmailsClicked: number;
  openRate: number;
  clickRate: number;
}

interface EmailCampaign {
  id: string;
  leadId: string;
  leadName: string;
  leadEmail: string;
  leadCompany: string;
  status: string;
  startedAt: string;
  emailsSent: number;
  emailsOpened: number;
  emailsClicked: number;
  scheduledEmails: number;
  nextEmail: string | null;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  templateType: string;
  delayDays: number;
  isActive: boolean;
}

interface ScheduledEmail {
  id: string;
  templateName: string;
  templateType: string;
  scheduledAt: string;
  sentAt: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  status: string;
  personalizedSubject: string;
}

export default function EmailDashboard() {
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);

  // Fetch email metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery<EmailMetrics>({
    queryKey: ['/api/email-campaigns/metrics'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch active campaigns
  const { data: campaigns, isLoading: campaignsLoading } = useQuery<EmailCampaign[]>({
    queryKey: ['/api/email-campaigns'],
    refetchInterval: 30000
  });

  // Fetch email templates
  const { data: templates, isLoading: templatesLoading } = useQuery<EmailTemplate[]>({
    queryKey: ['/api/email-templates']
  });

  // Fetch scheduled emails for selected campaign
  const { data: scheduledEmails } = useQuery<ScheduledEmail[]>({
    queryKey: ['/api/email-campaigns', selectedCampaign, 'emails'],
    enabled: !!selectedCampaign,
    refetchInterval: 15000
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-500';
      case 'opened': return 'bg-blue-500';
      case 'clicked': return 'bg-purple-500';
      case 'scheduled': return 'bg-yellow-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <CheckCircle className="w-4 h-4" />;
      case 'opened': return <Eye className="w-4 h-4" />;
      case 'clicked': return <MousePointer className="w-4 h-4" />;
      case 'scheduled': return <Clock className="w-4 h-4" />;
      case 'failed': return <XCircle className="w-4 h-4" />;
      default: return <Mail className="w-4 h-4" />;
    }
  };

  if (metricsLoading || campaignsLoading || templatesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando dashboard de email...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="email-dashboard">
      {/* Header */}
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold flex items-center gap-2" data-testid="dashboard-title">
          <Mail className="w-6 h-6 text-primary" />
          Email Nurturing Dashboard
        </h2>
        <p className="text-muted-foreground mt-1">
          Acompanhe suas campanhas de email automático e métricas de conversão
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="metric-campaigns">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Campanhas Ativas</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {metrics?.activeCampaigns || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              de {metrics?.totalCampaigns || 0} campanhas totais
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-emails-sent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emails Enviados</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {metrics?.totalEmailsSent || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              emails automáticos processados
            </p>
          </CardContent>
        </Card>

        <Card data-testid="metric-open-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Abertura</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {metrics?.openRate?.toFixed(1) || '0.0'}%
            </div>
            <Progress value={metrics?.openRate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card data-testid="metric-click-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Clique</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {metrics?.clickRate?.toFixed(1) || '0.0'}%
            </div>
            <Progress value={metrics?.clickRate || 0} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard */}
      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList>
          <TabsTrigger value="campaigns" data-testid="tab-campaigns">
            <Users className="w-4 h-4 mr-2" />
            Campanhas ({campaigns?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            <Mail className="w-4 h-4 mr-2" />
            Templates ({templates?.length || 0})
          </TabsTrigger>
        </TabsList>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-4">
          <div className="grid gap-4">
            {campaigns && campaigns.length > 0 ? (
              campaigns.map((campaign) => (
                <Card 
                  key={campaign.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${selectedCampaign === campaign.leadId ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => setSelectedCampaign(selectedCampaign === campaign.leadId ? null : campaign.leadId)}
                  data-testid={`campaign-${campaign.id}`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Zap className="w-5 h-5 text-primary" />
                          {campaign.leadName}
                        </CardTitle>
                        <CardDescription>
                          {campaign.leadCompany} • {campaign.leadEmail}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                          {campaign.status}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-1">
                          Iniciada em {formatDate(campaign.startedAt)}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{campaign.emailsSent}</div>
                        <div className="text-xs text-muted-foreground">Enviados</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{campaign.emailsOpened}</div>
                        <div className="text-xs text-muted-foreground">Abertos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{campaign.emailsClicked}</div>
                        <div className="text-xs text-muted-foreground">Cliques</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{campaign.scheduledEmails}</div>
                        <div className="text-xs text-muted-foreground">Agendados</div>
                      </div>
                    </div>

                    {campaign.nextEmail && (
                      <div className="bg-muted p-3 rounded-md">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4" />
                          <span className="font-medium">Próximo email:</span>
                          <span>{formatDate(campaign.nextEmail)}</span>
                        </div>
                      </div>
                    )}

                    {/* Email Timeline (shown when campaign is selected) */}
                    {selectedCampaign === campaign.leadId && scheduledEmails && (
                      <div className="mt-4 pt-4 border-t">
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          Timeline de Emails
                        </h4>
                        <div className="space-y-2">
                          {scheduledEmails.map((email) => (
                            <div 
                              key={email.id}
                              className="flex items-center justify-between p-3 bg-muted rounded-md"
                              data-testid={`scheduled-email-${email.id}`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${getStatusColor(email.status)}`} />
                                <div>
                                  <div className="font-medium">{email.templateName}</div>
                                  <div className="text-sm text-muted-foreground">
                                    {email.personalizedSubject}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-sm">
                                  {getStatusIcon(email.status)}
                                  <Badge variant="outline" className="text-xs">
                                    {email.status}
                                  </Badge>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {email.sentAt ? formatDate(email.sentAt) : formatDate(email.scheduledAt)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Nenhuma campanha ativa</h3>
                  <p className="text-muted-foreground mb-4">
                    Campanhas são iniciadas automaticamente quando leads são qualificados com score ≥ 70
                  </p>
                  <Badge variant="outline">
                    Total de campanhas: {metrics?.totalCampaigns || 0}
                  </Badge>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <div className="grid gap-4">
            {templates && templates.length > 0 ? (
              templates.map((template) => (
                <Card key={template.id} data-testid={`template-${template.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>{template.subject}</CardDescription>
                      </div>
                      <div className="text-right">
                        <Badge variant={template.isActive ? 'default' : 'secondary'}>
                          {template.isActive ? 'Ativo' : 'Inativo'}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-1">
                          Dia {template.delayDays}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{template.templateType}</Badge>
                      <span className="text-sm text-muted-foreground">
                        Enviado {template.delayDays === 0 ? 'imediatamente' : `após ${template.delayDays} dias`}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Nenhum template encontrado</h3>
                  <p className="text-muted-foreground">
                    Os templates de email serão inicializados automaticamente
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}