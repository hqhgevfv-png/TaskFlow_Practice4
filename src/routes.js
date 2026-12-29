
import HomePage from './pages/HomePage.vue'
import TasksPage from './pages/TasksPage.vue'
import ServerDataPage from './pages/ServerDataPage.vue'

const routes = [
  {
    path: '/',
    component: HomePage
  },
  {
    path: '/tasks/',
    component: TasksPage
  },
  {
    path: '/server-data/',
    component: ServerDataPage
  }
]

export default routes
