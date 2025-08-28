import React, { useState } from 'react';
import EventBrowse from './EventBrowse';
import MyTickets from './MyTickets';
import EventDetailPage from './EventDetailPage';
import { Event } from '../types';

interface CustomerDashboardProps {
  activeView: string;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ activeView }) => {
  const [detailedEvent, setDetailedEvent] = useState<Event | null>(null);

  const handleViewDetails = (event: Event) => {
    setDetailedEvent(event);
  };

  const handleBackToList = () => {
    setDetailedEvent(null);
  };
  
  if (detailedEvent) {
      return <EventDetailPage event={detailedEvent} onBack={handleBackToList} />;
  }

  switch (activeView) {
    case 'browse-events':
      return <EventBrowse onViewDetails={handleViewDetails} />;
    case 'my-tickets':
      return <MyTickets />;
    default:
      // Fallback to the main discovery page
      return <EventBrowse onViewDetails={handleViewDetails} />;
  }
};

export default CustomerDashboard;
