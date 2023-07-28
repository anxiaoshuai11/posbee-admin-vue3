<template>
    <div class="sidebarWrp" :class="toggleClass">
        <b-row class="d-flex justify-content-center" style="background-color: #ffffff" v-if="showSlider">
            <b-col lg="10" md="10" sm="12" class="">
                <div class="headerWrp d-flex align-items-center">
                    <div class="font-large-1 font-weight-bolder">{{title}}</div>
                    <div class="ml-20">{{router}}</div>
                    <div class="icon cursor-pointer user-select-none" @click="cancelBtn">
                        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M30 10L10 30" stroke="#333333" stroke-width="2" stroke-linecap="round"
                                  stroke-linejoin="round"/>
                            <path d="M10 10L30 30" stroke="#333333" stroke-width="2" stroke-linecap="round"
                                  stroke-linejoin="round"/>
                        </svg>
                    </div>
                </div>
            </b-col>
        </b-row>
        <slot v-if="showSlider"></slot>
    </div>
</template>

<script>

    export default {
        props: {
            visible: {
                type: Boolean,
                default: false
            },
            //标题
            title: {
                type: String,
                default: ''
            },
            //副标题
            router: {
                type: String,
                default: ''
            }
        },
        data() {
            return {
                toggleClass: '',
                showSlider: true  // false的话 !newval.visible => this.$refs为undefined
            }
        },
        watch: {
            visible(newVal) {
                if(newVal) {
                    clearTimeout(this.timeOut)
                    this.showSlider = true
                }else {
                    this.timeOut = setTimeout(() => {
                        this.showSlider = false
                    }, 300)
                }
                this.toggleClass = newVal ? 'showPopup' : ''
            }
        },
        methods: {
            cancelBtn() {
                if(this.$listeners['cancel']) {
                    this.$emit('cancel')
                }else {
                    this.$emit('update:visible', false)
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .sidebarWrp {
        width: 100vw;
        height: 100vh;
        background-color: #FAFAFA;
        position: fixed;
        top: 100vh;
        left: 0;
        z-index: 1040;
        transition: all 500ms;

        .headerWrp {
            width: 100%;
            /*background-color: #ffffff;*/
            padding: 40px 0 20px 0;
            position: relative;

            .icon {
                position: absolute;
                top: 40px;
                right: 0;
            }
        }
    }

    .showPopup {
        top: 0;
    }
</style>
