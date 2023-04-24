<template>
  <draggable
    v-model="tertiaryGroup"
    class="d-flex flex-wrap pl-40 pr-20"
    style="border-bottom: 1px solid #E6E6E6"
    group="tertiaryGroup"
    animation="300"
    dragClass="dragClass"
    ghostClass="ghostClass"
    chosenClass="chosenClass"
    filter=".disableDrag"
    @start=""
    @end=""
    :move="dragMoveFun"
  >
    <div
      :class="setTertiaryItemFun(item)"
      class="tertiary-group px-16 cursor-pointer mr-12 mb-20 user-select-none"
      @click.stop="clickTertiaryGroupFun(item)"
      v-for="(item, index) in tertiaryGroup" :key="index">
      <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.id"/>
      <span>{{item.text}}</span>
      <SubDropdown v-if="item.key"></SubDropdown>
    </div>
  </draggable>
</template>

<script>
  import draggable from 'vuedraggable'
  import SubDropdown from './SubDropdown'
  export default {
    components: {
      draggable,
      SubDropdown
    },
    data() {
      return {
        //三级菜单
        tertiaryGroup: [
          // {id: 0,text: '全部子分组', active: true},
        ]
      }
    },
    methods: {
      clickTertiaryGroupFun(item) {
        this.tertiaryGroup = this.tertiaryGroup.map(obj => {
          obj.active = item.key === obj.key
          return obj
        })
      },
      dragMoveFun(e) {
        //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
        return e.relatedContext.element.key !== 0
      },
      setTertiaryItemFun(item) {
        let classArr = []
        if(item.key === 0) {
          classArr.push('disableDrag')
        }
        if(item.active) {
          classArr.push('tertiary-group-active')
        }
        return classArr
      },
      onStart() {

      },
      onEnd(val, item) {

      },
    }
  }

</script>

<style lang="scss" scoped>
  .tertiary-group{
    width: fit-content;
    height: 38px;
    display: flex;
    align-items: center;
  }
  .tertiary-group-active{
    background-color: #F3F2FF;
    span{
      color: #695AFF;
    }
  }
</style>
