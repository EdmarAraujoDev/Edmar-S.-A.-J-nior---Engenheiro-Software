import React from 'react';
import { BranchNetwork } from '@/components/home/BranchNetwork';
import { DevelopmentTrail } from '@/components/home/DevelopmentTrail';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-12 py-2">
      <BranchNetwork />
      <DevelopmentTrail />
    </div>
  );
};
