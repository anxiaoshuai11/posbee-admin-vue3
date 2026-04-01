<template>
    <div style="height: 0">
        <div class="maskIcon cursor-pointer" :style="styles" @click="openMask">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M9.2997 17.7423C9.69931 18.0859 10.3472 18.0859 10.7468 17.7423L16.7003 12.6223C17.0999 12.2786 17.0999 11.7214 16.7003 11.3777L10.7468 6.25775C10.3472 5.91408 9.69931 5.91408 9.2997 6.25775C8.9001 6.60141 8.9001 7.15859 9.2997 7.50225L14.5296 12L9.2997 16.4977C8.9001 16.8414 8.9001 17.3986 9.2997 17.7423Z"
                    fill="white"
                />
            </svg>
        </div>
        <div id="mask" v-show="showMask" class="ml-sm-0" :class="!isVerticalMenuCollapsed || (isVerticalMenuCollapsed && isMouseHovered) ? 'ml-xl-260' : 'ml-xl-160'">
            <div class="mask-left p-20">
                <div>
                    <div v-for="(item, index) in options" :key="index" class="mb-20">
                        <div class="menu-one">
                            {{ $t(`${item.menus.label}`) }}
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path
                                    fill-rule="evenodd"
                                    clip-rule="evenodd"
                                    d="M6.25775 9.2997C5.91408 9.69931 5.91408 10.3472 6.25775 10.7468L11.3777 16.7003C11.7214 17.0999 12.2786 17.0999 12.6223 16.7003L17.7423 10.7468C18.0859 10.3472 18.0859 9.69931 17.7423 9.29971C17.3986 8.9001 16.8414 8.9001 16.4977 9.29971L12 14.5296L7.50225 9.2997C7.15859 8.9001 6.60141 8.9001 6.25775 9.2997Z"
                                    fill="black"
                                />
                            </svg>
                        </div>
                        <div class="menu-two cursor-pointer" v-for="(item2, index2) in item.list" :key="index2" @click="goRouter(item2)">
                            <div>
                                <span>{{ $t(`${item2.label}`) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div>
                    <div class="line mb-8"></div>
                    <div class="mask-back cursor-pointer" @click="showMask = false">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#333333">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M14.7003 6.25775C14.3007 5.91408 13.6528 5.91408 13.2532 6.25775L7.2997 11.3777C6.9001 11.7214 6.9001 12.2786 7.2997 12.6223L13.2532 17.7423C13.6528 18.0859 14.3007 18.0859 14.7003 17.7423C15.0999 17.3986 15.0999 16.8414 14.7003 16.4977L9.47036 12L14.7003 7.50225C15.0999 7.15859 15.0999 6.60141 14.7003 6.25775Z"
                            />
                        </svg>
                        <span>{{ this.$t('back') }}</span>
                    </div>
                </div>
            </div>
            <div class="mask-right" @click="showMask = false"></div>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
export default {
    props: {
        options: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            showMask: false,
            activePath: ''
        };
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        ...mapState('app', ['isVerticalMenuCollapsed', 'isMouseHovered']),
        styles() {
            return {
                left: this.currentBreakPoint == 'xl' ? (!this.isVerticalMenuCollapsed || (this.isVerticalMenuCollapsed && this.isMouseHovered) ? '260px' : '80px') : '0px'
            };
        }
    },
    methods: {
        openMask() {
            this.showMask = true;
        },
        goRouter(obj) {
            if (obj.name) {
                this.$router.push({
                    ...obj
                });
            } else if (obj.popupRef) {
                this.$refs[obj.popupRef].visible = true;
            }
            this.showMask = false;
        }
    }
};
</script>

<style scoped lang="scss">
#mask {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    margin-left: 0;
    margin-top: 65px;
    display: flex;
    z-index: 99999;

    .mask-left {
        width: 200px;
        height: 100%;
        background-color: white;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        border-left: 1px solid #e6e6e6;

        .menu-one {
            width: 100%;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 16px;
            font-style: normal;
            font-weight: 700;
            line-height: normal;
        }

        .menu-two {
            width: 100%;
            height: 39px;
            padding: 10px 0;
            font-size: 14px;
            font-style: normal;
            font-weight: 400;
            line-height: normal;
        }

        .menu-two:hover {
            color: #696aff;
        }

        .mask-back {
            width: 160px;
            height: 36px;
            border-radius: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 64px;
            font-size: 16px;
            font-style: normal;
            font-weight: 400;
            line-height: normal;
            padding: 0 12px;
            color: #333333;
        }

        .mask-back:hover {
            color: #696aff;
            background: var(--b-96, #f5f5f5);
            svg {
                fill: #696aff;
            }
        }

        .mask-left-bottom {
            width: 100%;
            height: 100px;
            display: flex;
            align-items: start;
            justify-content: space-between;
            padding-top: 10px;
            font-size: 16px;
            font-style: normal;
            font-weight: 400;
            line-height: normal;
            border-top: 1px solid #e6e6e6;
        }
    }

    .mask-right {
        width: calc(100vh - 460px);
        height: 100%;
    }
}

.maskIcon {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: end;
    padding-right: 5px;
    background-color: #695aff;
    position: fixed;
    top: 100px;
    border-radius: 0 15px 15px 0;
    z-index: 999;
}

.ml-xl-160 {
    margin-left: 80px !important;
}
</style>
