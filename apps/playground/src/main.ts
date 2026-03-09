import { createApp } from 'vue'
import { useComponentLibrary } from '@vue3-lib/core'
import App from './App.vue'
import './app-style.css'

const app = createApp(App)
// app.use(useComponentLibrary({ prefix: 'My' }))
app.use(
  useComponentLibrary({
    showLogs: true, // default: true
    components: { globallyRegister: false, exclude: [] },
    plugins: { exclude: [] },
    directives: { exclude: [] },
  })
)
app.mount('#app')
