<template>
    <div class="navbar-header d-xl-block d-none">
        <ul class="nav navbar-nav">
            <li class="nav-item">
                <b-link class="navbar-brand" to="/">
                    <b-img :src="appLogoImage" alt="appName" height="28" />
                </b-link>
            </li>
        </ul>
    </div>
</template>

<script>
import { BLink, BImg } from 'bootstrap-vue';
import { $themeConfig } from '@themeConfig';

export default {
    components: {
        BLink,
        BImg
    },
    setup() {
        // App Name
        const { appName, appLogoImage } = $themeConfig.app;
        return {
            appName,
            appLogoImage
        };
    }
};
</script>

<style></style>
