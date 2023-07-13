<template>
    <div class="subMenu">
        <div class="headerWrp">{{title}}</div>
        <div class="contentWrp">
            <SubNav :menus="menus" :scrollContainerId="scrollContainerId" :positionId="positionId"></SubNav>
            <div class="modeWrp" :id="scrollContainerId">
                <div
                    class="cardWrp"
                    :id="item.menus.type"
                    :class="posClass"
                    v-for="item in options"
                    :key="item.menus.type"
                >
                    <div class="title">{{ $t(`${item.menus.label}`)}}</div>
                    <div
                        class="itemWrp py-20 cursor-pointer user-select-none"
                        v-for="(obj, index) in item.list"
                        :key="index"
                        @click="$emit('clickItem', obj)"
                    >
                        <div class="menuWrp">
                            <div class="text" v-if="obj.label">{{ $t(`${obj.label}`)}}</div>
                            <div class="remark">{{$t(`${obj.remark}`)}}</div>
                        </div>
                        <div class="iconWrp">
                            <svg width="40" height="40" viewBox="0 0 40 40" fill="none"
                                 xmlns="http://www.w3.org/2000/svg">
                                <path d="M15 30L25 20L15 10" stroke="#333333" stroke-width="2" stroke-linecap="round"
                                      stroke-linejoin="round"/>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import {pagePosition} from '@/mixins/pagePosition'

    export default {
        props: {
            title: {
                type: String,
                default: ''
            },
            options: {
                type: Array,
                default: () => []
            }
        },
        mixins: [pagePosition],
        data() {
            return {
                posClass: 'homeMenuPos',
                scrollContainerId: 'homeMenuPosContainer',
                positionId: ''
            }
        },
        computed: {
            menus() {
                return this.options?.map(item => {
                    return item.menus
                }) || []
            },
        }
    }

</script>

<style lang="scss" scoped>
    .subMenu {
        width: 100%;
        color: #333333;
        padding-left: 90px;
        padding-right: 90px;
        box-sizing: border-box;
        position: relative;

        .headerWrp {
            width: inherit;
            font-weight: bold;
            font-size: 24px;
            line-height: 72px;
            margin-top: 20px;
            margin-bottom: 40px;
            border-bottom: 1px solid #E6E6E6;
            // padding-bottom: 26px;
            box-sizing: border-box;
            height: 72px;
        }

        .contentWrp {
            width: 100%;
            display: flex;
            align-items: flex-start;
            justify-content: flex-start;

            .modeWrp {
                width: 100%;
                height: calc(100vh - 22rem);
                overflow-x: inherit;
                overflow-y: scroll;
                -ms-overflow-style: none;
                scrollbar-width: none;

                &::-webkit-scrollbar {
                    display: none;
                }
            }
        }
    }

    .cardWrp {
        width: 100%;
        padding: 40px 40px 12px 40px;
        background-color: #ffffff;
        color: #333333;
        box-sizing: border-box;

        &:nth-child(n + 2) {
            margin-top: 22px;
        }

        .title {
            font-weight: bold;
            font-size: 20px;
            line-height: 24px;
        }

        .itemWrp {
            width: 100%;
            /*height: 114px;*/
            display: flex;
            align-items: center;
            border-bottom: 1px solid #E6E6E6;

            &:last-child {
                border: none;
            }

            .menuWrp {
                width: 90%;

                .text {
                    font-weight: 400;
                    font-size: 18px;
                    line-height: 24px;
                    margin-bottom: 12px;
                }

                .remark {
                    color: #999999;
                    font-weight: 400;
                    font-size: 16px;
                    line-height: 24px;
                }
            }

            .iconWrp {
                width: 20%;
                height: inherit;
                display: flex;
                justify-content: flex-end;
                align-items: center;
            }
        }
    }
</style>
