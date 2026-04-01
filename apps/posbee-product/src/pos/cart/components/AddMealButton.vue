<template>
    <div class="addmealbutton">
        <a href="javascript:void(0);" role="button" class="addmealbutton--container" @click="onclick">
            <img class="addicon" src="@/assets/images/cart/icon_add.png" alt="add icon" />
            {{ $t('continueToAdd') }}
        </a>
    </div>
</template>

<script>
export default {
    name: 'AddMealButton',
    methods: {
        onclick() {
            this.$emit('click');
        }
    }
};
</script>

<style lang="scss" scoped>
.addmealbutton {
    display: flex;
    justify-content: flex-end;

    &--container {
        margin: 20px 0;
        padding: 8.5px 20px;
        display: flex;
        align-items: center;
        font-size: 14px;
        font-weight: 600;
        color: #fff;
        border-radius: 22px;
        background: #ff3a3a;

        .addicon {
            width: 22px;
            height: 22px;
        }
    }
}
</style>
