import type { MahjongTile } from '@/types'

export default function TileArt({ tile }: { tile: MahjongTile }) {
  return (
    <img
      className="tile-art"
      src={import.meta.env.BASE_URL + 'assets/tiles/faces/' + tile + '.png'}
      width="192"
      height="272"
      alt=""
    />
  )
}
