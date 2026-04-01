<template>
    <NavBar :showContent="false">
        <template #content>
            <div class="navBar">
                <div class="navBar--gobackWrp" role="button">
                    <img class="image" src="../../../assets/images/common/turn-left.png" @click="goBackFun" alt="left arrow icon" />
                </div>
                <div class="navBar--inputWrp">
                    <input class="input" autofocus type="text" @keyup.enter="searchFun" :placeholder="$t('searchDish')" v-model="searchValue" />
                    <img v-show="!searchValue.length" class="search" src="../../../assets/images/common/icon_search.png" alt="search icon" />
                    <img v-if="searchValue.length" class="closed" src="../../../assets/images/common/clear.png" alt="clear icon" @click="clearFun" />
                </div>
            </div>
        </template>
    </NavBar>
</template>

<script>
import { useMainStore } from '@/store';

export default {
    data() {
        return {
            searchValue: '',
            offset: [20, 16]
        };
    },
    computed: {
        cartTotal() {
            return useMainStore().cartTotal;
        }
    },
    methods: {
        goBackFun() {
            this.searchValue = '';
            this.searchFun();
            this.$router.back();
        },
        searchFun() {
            this.$emit('onSearch', this.searchValue);
        },
        clearFun() {
            this.searchValue = '';
        }
    }
};
</script>

<style lang="scss" scoped>
.navBar {
    width: 100%;
    height: inherit;
    display: flex;
    align-items: center;
    border-bottom: 0 !important;
    &--gobackWrp {
        padding: 0 10px;
        height: inherit;
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;

        .image {
            width: 22px;
            height: 22px;
        }
    }

    &--inputWrp {
        flex: 1;
        height: 44px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        background-color: #f5f5f8;
        padding: 0 10px;
        position: relative;

        .input {
            flex: 1;
            background-color: transparent;
            border: none;
            outline: none;
            color: #333333;
            font-size: 16px;
            font-weight: 500;
            line-height: 22px;
        }
    }
}

.search {
    width: 14px;
    height: 14px;
}

.closed {
    width: 24px;
    height: 24px;
    cursor: pointer;
}
</style>
