import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import ProjectList from "@/pages/ProjectList";
import ProjectCreate from "@/pages/ProjectCreate";
import ProjectDetail from "@/pages/ProjectDetail";
import RFPManagement from "@/pages/RFPManagement";
import ProposalManagement from "@/pages/ProposalManagement";
import ProjectPlanning from "@/pages/ProjectPlanning";
import EstimationManagement from "@/pages/EstimationManagement";
import RequirementsDefinition from "@/pages/RequirementsDefinition";
import ChatRoom from "@/pages/ChatRoom";
import GlobalRFPManagement from "@/pages/GlobalRFPManagement";
import GlobalProposalManagement from "@/pages/GlobalProposalManagement";
import GlobalEstimationManagement from "@/pages/GlobalEstimationManagement";
import GlobalScheduleManagement from "@/pages/GlobalScheduleManagement";
import GlobalRequirementsManagement from "@/pages/GlobalRequirementsManagement";
import GlobalChatManagement from "@/pages/GlobalChatManagement";
import ProposalEditor from "@/pages/ProposalEditor";
import Layout from "@/components/Layout";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Layout>
          <Route path="/" component={Dashboard} />
          <Route path="/projects" component={ProjectList} />
          <Route path="/projects/new" component={ProjectCreate} />
          <Route path="/projects/:id" component={ProjectDetail} />
          <Route path="/projects/:id/rfp" component={RFPManagement} />
          <Route path="/projects/:id/proposal" component={ProposalManagement} />
          <Route path="/projects/:id/planning" component={ProjectPlanning} />
          <Route path="/projects/:id/estimation" component={EstimationManagement} />
          <Route path="/projects/:id/requirements" component={RequirementsDefinition} />
          <Route path="/projects/:id/proposal/edit" component={ProposalEditor} />
          <Route path="/projects/:id/chat/:stage" component={ChatRoom} />
          <Route path="/rfp" component={GlobalRFPManagement} />
          <Route path="/proposals" component={GlobalProposalManagement} />
          <Route path="/estimations" component={GlobalEstimationManagement} />
          <Route path="/schedules" component={GlobalScheduleManagement} />
          <Route path="/requirements" component={GlobalRequirementsManagement} />
          <Route path="/chat" component={GlobalChatManagement} />
        </Layout>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
