<template>
    <div class="navbar-container d-flex content align-items-center">
        <!-- Nav Menu Toggler -->
        <ul class="nav navbar-nav d-xl-none">
            <li class="nav-item hover" @click="toggleVerticalMenuActive">
                <b-link class="nav-link">
                    <feather-icon icon="MenuIcon" size="21" />
                </b-link>
            </li>
        </ul>

        <!-- Left Col -->
        <b-navbar-nav class="nav align-items-center nav-left-area">
            <merchant-toggle />
        </b-navbar-nav>

        <b-navbar-nav class="nav align-items-center ml-auto nav-right-area">
            <locale />
            <!--<dark-Toggler class="d-none d-lg-block" />
      <search-bar />
      <cart-dropdown />
      <notification-dropdown /> -->
            <user-dropdown />
        </b-navbar-nav>
    </div>
</template>

<script>
import { BLink, BNavbarNav } from 'bootstrap-vue';
import Bookmarks from './components/Bookmarks.vue';
import MerchantToggle from './components/MerchantToggle.vue';
import Locale from './components/Locale.vue';
import SearchBar from './components/SearchBar.vue';
import DarkToggler from './components/DarkToggler.vue';
import CartDropdown from './components/CartDropdown.vue';
import NotificationDropdown from './components/NotificationDropdown.vue';
import UserDropdown from './components/UserDropdown.vue';

export default {
    components: {
        BLink,

        // Navbar Components
        BNavbarNav,
        Bookmarks,
        Locale,
        MerchantToggle,
        SearchBar,
        DarkToggler,
        CartDropdown,
        NotificationDropdown,
        UserDropdown
    },
    props: {
        toggleVerticalMenuActive: {
            type: Function,
            default: () => {}
        }
    }
};
</script>

<style lang="scss" scoped>
.navbar-container {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
}
.nav-item {
    padding-top: 0.8rem !important;
    padding-bottom: 0.8rem !important;
}
.hover {
    position: relative !important;
    &:after {
        display: block;
        content: '';
        position: absolute;
        left: -20%;
        width: 140%;
        height: 140%;
        top: -20%;
    }
}
.nav-left-area {
    margin-right: auto;
    & > li {
        position: relative !important;
    }
}

.nav-right-area {
    & > li {
        position: relative !important;
    }
}
</style>
