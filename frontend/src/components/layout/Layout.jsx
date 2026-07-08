import FeedbackTrigger from '../feedback/FeedbackTrigger';

<div className="app-layout">
  {/* Your existing layout */}
  <Sidebar />
  <main>
    {children}
  </main>
  <Player />
  
  {/* ADD FEEDBACK TRIGGER */}
  <FeedbackTrigger />
</div>
