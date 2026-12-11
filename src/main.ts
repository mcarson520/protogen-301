import { createApp } from 'vue'
import 'vuetify/styles'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import { router } from './router'
import './styles/base.css'

createApp(App).use(vuetify).use(router).mount('#app')
