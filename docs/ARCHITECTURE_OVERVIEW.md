# Protogen Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                PROTOGEN PLATFORM                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐            │
│  │   USER PORTAL    │    │   ADMIN PANEL   │    │   SHARED LIB    │            │
│  │   (React/Vite)  │    │   (React/Vite)  │    │   (TypeScript)  │            │
│  │                 │    │                 │    │                 │            │
│  │ • Scene Viewer   │    │ • Graph Studio  │    │ • Components    │            │
│  │ • Navigation    │    │ • Scene Mgmt    │    │ • Hooks         │            │
│  │ • Feedback      │    │ • User Mgmt     │    │ • Services      │            │
│  │ • Auth (OAuth)  │    │ • Analytics     │    │ • Systems       │            │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘            │
│           │                       │                       │                    │
│           └───────────────────────┼───────────────────────┘                    │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                        SHARED SYSTEMS LAYER                             │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │  NAVIGATOR  │ │   SCENE     │ │   DIALOG    │ │  TOOLBAR    │      │   │
│  │  │   SYSTEM    │ │   SYSTEM    │ │   SYSTEM    │ │   SYSTEM    │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • Routing   │ │ • Scene     │ │ • Modal     │ │ • Widgets   │      │   │
│  │  │ • History   │ │   Types     │ │ • Toast     │ │ • Drawers   │      │   │
│  │  │ • Context   │ │ • Slides    │ │ • Fullscreen│ │ • Actions   │      │   │
│  │  │ • URL Sync  │ │ • Items     │ │ • Sidebar   │ │ • Responsive│      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │  AUTHORING  │ │   GRAPH     │ │   FEEDBACK  │ │  PERMISSIONS│      │   │
│  │  │   SYSTEM    │ │   STUDIO    │ │   SYSTEM    │ │   SYSTEM    │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • Overlay   │ │ • Sigma.js  │ │ • Comments  │ │ • Standing  │      │   │
│  │  │ • Preview   │ │ • Layouts   │ │ • Ratings   │ │ • Roles     │      │   │
│  │  │ • Tools     │ │ • Selection │ │ • Threads   │ │ • Scopes    │      │   │
│  │  │ • Validation│ │ • Interaction│ │ • Moderation│ │ • Access    │      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                          API LAYER (Laravel)                           │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │   SCENE     │ │   GRAPH     │ │   FEEDBACK  │ │   AUTH      │      │   │
│  │  │ CONTROLLERS │ │ CONTROLLERS │ │ CONTROLLERS │ │ CONTROLLERS │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • Scene     │ │ • Node      │ │ • Feedback  │ │ • OAuth     │      │   │
│  │  │ • Deck      │ │ • Edge      │ │ • Comments  │ │ • User      │      │   │
│  │  │ • Slide     │ │ • Subgraph  │ │ • Moderation│ │ • Admin     │      │   │
│  │  │ • Item      │ │ • Query     │ │ • Reports   │ │ • Roles     │      │   │
│  │  │ • Link      │ │ • Traversal │ │ • Analytics │ │ • Permissions│     │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                        DATA LAYER (PostgreSQL)                          │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │   CORE      │ │   SCENE     │ │   USER      │ │   SYSTEM    │      │   │
│  │  │   GRAPH     │ │   DATA      │ │   DATA      │ │   DATA      │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • nodes     │ │ • scenes    │ │ • users     │ │ • tenants   │      │   │
│  │  │ • edges     │ │ • slides    │ │ • roles     │ │ • permissions│     │   │
│  │  │ • subgraphs │ │ • items     │ │ • memberships│ │ • feedback  │      │   │
│  │  │ • types     │ │ • links     │ │ • oauth     │ │ • snapshots │      │   │
│  │  │ • metadata  │ │ • contexts  │ │ • standing  │ │ • cache     │      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Scene Types Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              SCENE TYPE SYSTEM                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐            │
│  │   GRAPH SCENE   │    │   CARD SCENE    │    │ DOCUMENT SCENE  │            │
│  │                 │    │                 │    │                 │            │
│  │ • Subgraph      │    │ • Slides        │    │ • HTML Content  │            │
│  │ • Sigma.js      │    │ • Animations    │    │ • Anchors       │            │
│  │ • Interactions  │    │ • Transitions   │    │ • Navigation    │            │
│  │ • Layouts       │    │ • CTAs          │    │ • Media         │            │
│  │ • Selection     │    │ • Themes        │    │ • Links         │            │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘            │
│           │                       │                       │                    │
│           └───────────────────────┼───────────────────────┘                    │
│                                   │                                            │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐            │
│  │ DASHBOARD SCENE │    │  ROADMAP SCENE  │    │  CUSTOM SCENE   │            │
│  │                 │    │                 │    │                 │            │
│  │ • Widgets       │    │ • Phases        │    │ • Plugin        │            │
│  │ • Grid Layout   │    │ • Milestones    │    │ • Custom Logic  │            │
│  │ • Data Sources  │    │ • Progress      │    │ • Extensions    │            │
│  │ • Real-time     │    │ • Timeline      │    │ • Integration   │            │
│  │ • Filters       │    │ • Architecture  │    │ • Specialized   │            │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘            │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW SYSTEM                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐            │
│  │   USER INPUT    │    │   NAVIGATION     │    │   SCENE DATA     │            │
│  │                 │    │                 │    │                 │            │
│  │ • Interactions  │    │ • URL Changes    │    │ • Scene Items    │            │
│  │ • Form Data     │    │ • History        │    │ • Slide Content │            │
│  │ • Feedback      │    │ • Context        │    │ • Graph Data     │            │
│  │ • Auth          │    │ • Breadcrumbs    │    │ • Metadata       │            │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘            │
│           │                       │                       │                    │
│           └───────────────────────┼───────────────────────┘                    │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                        SHARED SYSTEMS PROCESSING                        │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │  VALIDATION │ │  TRANSFORM  │ │   CACHE     │ │   SYNC      │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • Input     │ │ • Format    │ │ • Scene     │ │ • URL       │      │   │
│  │  │ • Auth      │ │ • Structure │ │ • Graph     │ │ • History   │      │   │
│  │  │ • Perms     │ │ • Optimize  │ │ • User      │ │ • Context   │      │   │
│  │  │ • Business  │ │ • Validate  │ │ • API       │ │ • State     │      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                           API PROCESSING                                │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │   ROUTING   │ │  MIDDLEWARE  │ │ CONTROLLERS │ │   MODELS    │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • REST      │ │ • Auth       │ │ • Business  │ │ • Eloquent  │      │   │
│  │  │ • GraphQL   │ │ • CORS       │ │ • Logic     │ │ • Relations │      │   │
│  │  │ • WebSocket │ │ • Rate Limit │ │ • Validation│ │ • Scopes    │      │   │
│  │  │ • Events    │ │ • Logging    │ │ • Response  │ │ • Events    │      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                        DATABASE OPERATIONS                             │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │   QUERIES   │ │ TRANSACTIONS│ │   INDEXES   │ │   CACHE     │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • CRUD      │ │ • ACID      │ │ • Performance│ │ • Redis     │      │   │
│  │  │ • Graph     │ │ • Rollback  │ │ • Search    │ │ • Memory    │      │   │
│  │  │ • Relations │ │ • Consistency│ │ • Unique    │ │ • Query     │      │   │
│  │  │ • Aggregates│ │ • Isolation  │ │ • Composite │ │ • Session   │      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Multi-Tenant Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           MULTI-TENANT SYSTEM                                   │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐            │
│  │   TENANT A      │    │   TENANT B      │    │   TENANT C      │            │
│  │                 │    │                 │    │                 │            │
│  │ • Scenes        │    │ • Scenes        │    │ • Scenes        │            │
│  │ • Decks         │    │ • Decks         │    │ • Decks         │            │
│  │ • Users         │    │ • Users         │    │ • Users         │            │
│  │ • Feedback      │    │ • Feedback      │    │ • Feedback      │            │
│  │ • Themes        │    │ • Themes        │    │ • Themes        │            │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘            │
│           │                       │                       │                    │
│           └───────────────────────┼───────────────────────┘                    │
│                                   │                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │                        SHARED KNOWLEDGE BASE                           │   │
│  │                                                                         │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐      │   │
│  │  │   CORE      │ │   FEEDBACK  │ │   ANALYTICS │ │   SYSTEM    │      │   │
│  │  │   GRAPH     │ │ AGGREGATION │ │ AGGREGATION │ │   DATA      │      │   │
│  │  │             │ │             │ │             │ │             │      │   │
│  │  │ • Nodes     │ │ • Comments  │ │ • Usage     │ │ • Users     │      │   │
│  │  │ • Edges     │ │ • Ratings   │ │ • Patterns  │ │ • Roles     │      │   │
│  │  │ • Types     │ │ • Reports   │ │ • Insights  │ │ • Permissions│     │   │
│  │  │ • Metadata  │ │ • Trends    │ │ • Metrics   │ │ • Config    │      │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Key Architectural Principles

### 1. **Scene-Centric Design**
- All content is organized around scenes as the primary unit
- Scenes can contain multiple types of content (graph, document, card, dashboard)
- Unified navigation and authoring experience across scene types

### 2. **Central Graph System**
- Single source of truth for all graph data
- Subgraphs provide logical groupings for efficient traversal
- Dual execution: SQL CTEs + in-memory algorithms

### 3. **Multi-Tenant Isolation**
- Complete content isolation between tenants
- Shared knowledge aggregation in Core Graph
- Tenant-specific themes and configurations

### 4. **Modular Architecture**
- Shared library provides common functionality
- System modules (Navigator, Scene, Dialog, Toolbar) are independently loadable
- Plugin system for future extensibility

### 5. **Progressive Enhancement**
- Core functionality works without JavaScript
- Enhanced features through progressive loading
- Graceful degradation for older browsers

### 6. **Performance Optimization**
- Snapshot system for fast content delivery
- CDN-friendly static asset generation
- Lazy loading and code splitting
- Efficient caching strategies

## Technology Stack

### Frontend
- **React 18** - Component-based UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Sigma.js** - Graph visualization library

### Backend
- **Laravel 12** - PHP web framework
- **PostgreSQL** - Primary database
- **Laravel Sanctum** - API authentication
- **Redis** - Caching and sessions

### Infrastructure
- **Docker** - Containerization
- **Nginx** - Web server and reverse proxy
- **pgAdmin** - Database administration

## Security Model

### Authentication
- OAuth 2.0 integration (Google, GitHub)
- Laravel Sanctum for API tokens
- Session-based authentication for web

### Authorization
- Standing-based permission system
- Role-based access control
- Tenant-level isolation
- Granular permissions for different operations

### Data Protection
- Multi-tenant data isolation
- Encrypted sensitive data
- Audit logging for security events
- Rate limiting and abuse prevention

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Database read replicas
- CDN integration for static assets
- Microservice-ready architecture

### Performance
- Efficient database queries with proper indexing
- Caching at multiple levels (Redis, CDN, browser)
- Lazy loading and code splitting
- Optimized asset delivery

### Monitoring
- Application performance monitoring
- Database query optimization
- User experience tracking
- Error logging and alerting

This architecture provides a solid foundation for the Protogen platform while maintaining flexibility for future enhancements and the planned evolution to Endogen and Ethosphere.



