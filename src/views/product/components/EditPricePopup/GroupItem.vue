<template>
  <div class="d-flex align-items-center justify-content-between min-h-60">
    <div class="d-flex align-items-center cursor-pointer" @click="$emit('toggle')">
      <b-form-checkbox
        indeterminate
        v-model="tableChecked"
        :value="group.id">
      </b-form-checkbox>
      <div class="ml-20">
        <ExpansionArrowSVG :class="group.contraction ? '' : 'arrow-up'"></ExpansionArrowSVG>
        <span class="ml-12">{{group.name}}</span>
      </div>
    </div>
  </div>
</template>

<script>
  import ExpansionArrowSVG from './ExpansionArrowSVG'

  export default {
    components: {
      ExpansionArrowSVG
    },
    props: {
      group: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        tableChecked: []
      }
    }
  }

</script>

<style lang="scss" scoped>
  .arrow-up{
    transform: rotate(180deg);
  }
</style>
