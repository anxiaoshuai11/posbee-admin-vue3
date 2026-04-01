<template>
    <Modal v-model="visible" title="Tell us a bit more" :showBtn="false" :mode="false">
        <template #content>
            <div class="textarea-wrp">
                <textarea class="textarea" maxlength="250" v-model="comment" placeholder="Your feedback helps us improve." />
                <div class="limit">{{ comment.length }}/250 Characters</div>
                <div class="button" @click="sendFun">SEND</div>
            </div>
        </template>
    </Modal>
</template>
<script>

export default {
    name: 'InputModal',
    data() {
        return {
            visible: false,
            comment: ''
        };
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.$nextTick(() => {
                    this.comment = '';
                });
            }
        }
    },
    methods: {
        sendFun() {
            if (!this.comment) {
                this.$toast('Please enter your review');
                return;
            }
            this.$emit('submit', { type: 'input', comment: this.comment });
        }
    }
};
</script>
<style scoped lang="scss">
.textarea-wrp {
    width: 100%;
    padding-left: 15px;
    padding-right: 15px;
    box-sizing: border-box;
    margin-top: 15px;
    .textarea {
        width: 100%;
        height: 160px;
        border: 1px solid #dcdcdf;
        border-radius: 10px;
        padding: 15px;
        box-sizing: border-box;
        resize: none;
        font-family: inherit;
    }
    .limit {
        color: #b9b9b9;
        font-size: 12px;
        margin-top: 10px;
    }
    .button {
        margin-top: 30px;
        margin-left: auto;
        margin-right: auto;
        margin-bottom: 17px;
        width: 140px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #7469f4;
        border-radius: 30px;
        color: #ffffff;
        cursor: pointer;
    }
}
</style>
