import { createApp } from 'vue'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import { router } from './router'
import './styles/base.css'

createApp(App).use(vuetify).use(router).mount('#app')
