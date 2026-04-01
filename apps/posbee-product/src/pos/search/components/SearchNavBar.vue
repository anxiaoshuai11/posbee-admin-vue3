<template>
    <NavBar :showContent="false">
        <template #content>
            <div class="navBar">
                <div class="navBar--gobackWrp" role="button">
                    <img class="image" src="../../../assets/images/common/turn-left.png" @click="goBackFun" alt="left arrow icon" />
                </div>
                <div class="navBar--inputWrp">
                    <!-- <div class="navBar--inputWrp--search" role="button" @click="searchFun">
                        <img class="image" src="../../../assets/images/common/icon_search.png" alt="search icon" />
                    </div> -->
                    <div class="input">
                        <img v-show="!searchValue.length" class="search" src="../../../assets/images/common/icon_search.png" alt="search icon" />
                        <input
                            class="input-field"
                            ref="searchInput"
                            type="text"
                            v-model="searchValue"
                            :placeholder="$t('searchDish')"
                            @keyup.enter="searchFun"
                        />
                        <img v-if="searchValue.length" class="closed" src="../../../assets/images/common/clear.png" alt="clear icon" @click="clearFun" />
                    </div>
                </div>
                <!-- <div class="navBar--shopWrp" role="button" @click="toShopPage">
                    <img class="image" src="../../../assets/images/common/icon_shop_red.png" alt="shop icon" />
                    <u-badge absolute max="99" bgColor="#FFD953" color="#333 " :value="cartTotal" :offset="offset"></u-badge>
                </div> -->
            </div>
        </template>
    </NavBar>
</template>

<script>
import NavBar from '@/components/NavBar/NavBar.vue';
import { useMainStore } from '@/store';

export default {
    components: {
        NavBar
    },
    data() {
        return {
            searchValue: '',
            offset: [20, 16]
        };
    },
    computed: {
        cartTotal() { return useMainStore().cartTotal }
    },
    mounted() {
        this.$nextTick(() => {
            this.$refs.searchInput && this.$refs.searchInput.focus();
        });
    },
    methods: {
        goBackFun() {
            this.searchValue = '';
            this.searchFun();
            // this.historyBack()
            this.$router.back();
        },
        searchFun() {
            this.$gtagFun('type_SearchEnterButton');
            this.$emit('onSearch', this.searchValue);
        },
        toShopPage() {
            this.$gtagFun('type_SearchToCart');
            this.$router.push('/pos/cart/cart');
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

        .image {
            width: 22px;
            height: 22px;
        }
    }

    &--inputWrp {
        flex: 1;
        height: 43.5px;
        border-radius: 4px;
        display: flex;

        &--search {
            width: 40px;
            height: inherit;
            padding-right: 8px;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: flex-end;

            .image {
                width: 16px;
                height: 16px;
                margin: 0;
            }
        }

        .input {
            background-color: #f5f5f8;
            color: #333333;
            font-size: 16px;
            font-weight: 500;
            line-height: 22px;
            border-radius: 10px;
            border: 0;
            display: flex;
            align-items: center;
            padding: 0 10px;
            width: 100%;
            box-sizing: border-box;
        }

        .input-field {
            flex: 1;
            border: 0;
            outline: none;
            background: transparent;
            color: #333333;
            font-size: 16px;
            font-weight: 500;
            line-height: 22px;
        }
    }

    &--shopWrp {
        width: 67.5px;
        height: inherit;
        display: flex;
        align-items: center;
        padding-left: 18.5px;
        box-sizing: border-box;

        .image {
            width: 28px;
            height: 26px;
        }
    }
}

.search {
    width: 13.5px;
    height: 13.5px;
}

.closed {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
}
</style>
