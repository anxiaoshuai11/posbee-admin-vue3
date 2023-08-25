<template>
  <div class="navbar-header d-xl-block d-none">
    <ul class="nav navbar-nav">
      <li class="nav-item">
        <b-link
          class="navbar-brand"
          to="/"
        >
          <!-- <span class="brand-logo">
            <b-img
              :src="appLogoImage"
              alt="logo"
            />
          </span> -->
           <!-- <h2 class="brand-text"> -->
                <!-- {{ appName }} --111 -->
                <span class="brand-logo-name">
                  <b-img :src="appName" alt="appName" />
              </span>
              <!-- </h2> -->
        </b-link>
      </li>
    </ul>
  </div>
</template>

<script>
import { BLink, BImg } from 'bootstrap-vue'
import { $themeConfig } from '@themeConfig'

export default {
  components: {
    BLink,
    BImg,
  },
  setup() {
    // App Name
    const { appName, appLogoImage } = $themeConfig.app
    return {
      appName,
      appLogoImage,
    }
  },
}
</script>

<style>
.brand-logo-name {
    width: 153px;
    margin-left: .625rem;

    img {
        width: 100%;
        object-fit: contain;
    }
}
</style>
