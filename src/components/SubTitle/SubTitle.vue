<template>
    <section>
        <div class="subWrp d-flex align-items-center">
            <div class="cursor-pointer" @click="goBackFun">
                <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </div>
            <div class="title" v-if="!$slots.content">{{ title }}</div>
            <slot name="content"></slot>
        </div>
        <div class="color999 pl-40" style="margin-top: 0.5rem">{{ remark }}</div>
    </section>
</template>

<script>
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        remark: {
            type: String,
            default: ''
        },
        backRouter: {
            type: String,
            default: ''
        },
        isSelfBack: {
            type: Boolean,
            default: false
        }
    },
    methods: {
        goBackFun() {
            if (this.isSelfBack) {
                this.$emit('selfBack');
            } else {
                if (this.backRouter !== '') {
                    this.$router.push({
                        name: this.backRouter
                    });
                } else {
                    this.$router.go(-1);
                }
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.subWrp {
    height: 40px;
}

.title {
    font-weight: bold;
    font-size: 24px;
    line-height: 24px;
    color: #333333;
}

@media screen and (max-width: 576px) {
    .title {
        font-size: 16px;
    }
}
</style>
